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

/**
 * The first page of a PDF receipt as a PNG, for the thumbnails, the receipt
 * card and the receipt viewer (Android's web view cannot show a PDF). The
 * platform's PdfRenderer draws it off the main thread; the file goes in the
 * cache, named after the PDF and the size, and a receipt's PDF never changes
 * under its name (a replaced receipt gets a new one), so each is drawn once.
 */
class PdfThumbnailModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("PdfThumbnail")

    AsyncFunction("firstPage") { fileUri: String, maxSize: Int ->
      val path = Uri.parse(fileUri).path ?: throw UnreadablePdfException()
      val source = File(path)
      if (!source.isFile) throw UnreadablePdfException()
      val side = maxSize.coerceIn(16, 2048)
      val cacheDir = appContext.reactContext?.cacheDir ?: throw UnreadablePdfException()
      val folder = File(cacheDir, "receipt-pdf-thumbnails")
      val target = File(folder, "${source.nameWithoutExtension}-$side.png")
      if (target.isFile) return@AsyncFunction Uri.fromFile(target).toString()

      try {
        ParcelFileDescriptor.open(source, ParcelFileDescriptor.MODE_READ_ONLY).use { descriptor ->
          PdfRenderer(descriptor).use { renderer ->
            if (renderer.pageCount == 0) throw UnreadablePdfException()
            renderer.openPage(0).use { page ->
              val scale = side.toFloat() / maxOf(page.width, page.height)
              val bitmap =
                Bitmap.createBitmap(
                  maxOf(1, (page.width * scale).toInt()),
                  maxOf(1, (page.height * scale).toInt()),
                  Bitmap.Config.ARGB_8888,
                )
              // PdfRenderer leaves what the page does not paint transparent.
              bitmap.eraseColor(Color.WHITE)
              page.render(bitmap, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY)
              folder.mkdirs()
              val partial = File(folder, "${target.name}.part")
              FileOutputStream(partial).use { out ->
                bitmap.compress(Bitmap.CompressFormat.PNG, 100, out)
              }
              bitmap.recycle()
              partial.renameTo(target)
            }
          }
        }
      } catch (error: CodedException) {
        throw error
      } catch (error: Exception) {
        // A locked (password) PDF throws SecurityException, a broken one IOException.
        throw UnreadablePdfException()
      }
      Uri.fromFile(target).toString()
    }
  }
}

class UnreadablePdfException : CodedException("The PDF could not be read")
