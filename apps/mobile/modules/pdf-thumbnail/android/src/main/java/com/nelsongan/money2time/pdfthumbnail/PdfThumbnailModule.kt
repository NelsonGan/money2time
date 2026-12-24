package com.nelsongan.money2time.pdfthumbnail

import android.graphics.Bitmap
import android.graphics.Color
import android.graphics.pdf.PdfRenderer
import android.net.Uri
import android.os.ParcelFileDescriptor
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import java.io.FileOutputStream
import java.util.UUID

private const val MAX_SIDE = 2048

/**
 * The first page of a PDF receipt as a PNG, for the thumbnails, the receipts
 * grid and the receipt viewer (Android's web view cannot show a PDF). The
 * platform's PdfRenderer draws it off the main thread, as a viewer shows it
 * (its crop box, turned by its rotation); the file goes in the cache, named
 * after the PDF, the size and the fit, and a receipt's PDF never changes under
 * its name (a replaced receipt gets a new one), so each is drawn once.
 * `forget` deletes them with the receipt.
 */
class PdfThumbnailModule : Module() {
  private fun folder(): File =
    File(appContext.reactContext?.cacheDir ?: throw UnreadablePdfException(), "receipt-pdf-thumbnails")

  override fun definition() = ModuleDefinition {
    Name("PdfThumbnail")

    AsyncFunction("firstPage") { fileUri: String, maxSize: Int, cover: Boolean ->
      val path = Uri.parse(fileUri).path ?: throw UnreadablePdfException()
      val source = File(path)
      if (!source.isFile) throw UnreadablePdfException()
      val side = maxSize.coerceIn(16, MAX_SIDE)
      val folder = folder()
      val target = File(folder, "${source.nameWithoutExtension}-$side${if (cover) "c" else "f"}.png")
      if (target.isFile) return@AsyncFunction Uri.fromFile(target).toString()

      // Each drawing writes its own partial file, so two at once never mix.
      val partial = File(folder, "${target.name}.${UUID.randomUUID()}.part")
      try {
        ParcelFileDescriptor.open(source, ParcelFileDescriptor.MODE_READ_ONLY).use { descriptor ->
          PdfRenderer(descriptor).use { renderer ->
            if (renderer.pageCount == 0) throw UnreadablePdfException()
            renderer.openPage(0).use { page ->
              val width = page.width.toFloat()
              val height = page.height.toFloat()
              if (width <= 0f || height <= 0f) throw UnreadablePdfException()
              // A very long receipt filled by its width stays a sane bitmap.
              val scale =
                minOf(
                  side / (if (cover) minOf(width, height) else maxOf(width, height)),
                  MAX_SIDE * 2f / maxOf(width, height),
                )
              val bitmap =
                Bitmap.createBitmap(
                  maxOf(1, Math.round(width * scale)),
                  maxOf(1, Math.round(height * scale)),
                  Bitmap.Config.ARGB_8888,
                )
              try {
                // PdfRenderer leaves what the page does not paint transparent.
                bitmap.eraseColor(Color.WHITE)
                page.render(bitmap, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY)
                folder.mkdirs()
                FileOutputStream(partial).use { out ->
                  if (!bitmap.compress(Bitmap.CompressFormat.PNG, 100, out)) {
                    throw UnreadablePdfException()
                  }
                }
              } finally {
                bitmap.recycle()
              }
            }
          }
        }
        // Another drawing of the same file may have finished first: keep its.
        if (!partial.renameTo(target) && !target.isFile) throw UnreadablePdfException()
      } catch (error: CodedException) {
        throw error
      } catch (error: Exception) {
        // A locked (password) PDF throws SecurityException, a broken one IOException.
        throw UnreadablePdfException()
      } finally {
        partial.delete()
      }
      Uri.fromFile(target).toString()
    }

    AsyncFunction("forget") { fileUri: String ->
      val name = Uri.parse(fileUri).path?.let { File(it).nameWithoutExtension } ?: return@AsyncFunction
      folder().listFiles { file -> file.name.startsWith("$name-") }?.forEach { it.delete() }
    }
  }
}

class UnreadablePdfException : CodedException("The PDF could not be read")
