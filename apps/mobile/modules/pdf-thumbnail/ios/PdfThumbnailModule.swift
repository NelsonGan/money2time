import ExpoModulesCore
import PDFKit
import UIKit

/**
 The first page of a PDF receipt as a PNG, for the thumbnails and the receipt
 card. PDFKit draws it on a background queue; the file goes in the cache,
 named after the PDF and the size, and a receipt's PDF never changes under its
 name (a replaced receipt gets a new one), so each is drawn once.
 */
public class PdfThumbnailModule: Module {
  public func definition() -> ModuleDefinition {
    Name("PdfThumbnail")

    AsyncFunction("firstPage") { (fileUri: String, maxSize: Int) -> String in
      guard let source = URL(string: fileUri), source.isFileURL else {
        throw PdfThumbnailError.unreadable
      }
      let side = max(16, min(maxSize, 2048))
      let folder = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0]
        .appendingPathComponent("receipt-pdf-thumbnails", isDirectory: true)
      let target = folder.appendingPathComponent(
        "\(source.deletingPathExtension().lastPathComponent)-\(side).png")
      if FileManager.default.fileExists(atPath: target.path) {
        return target.absoluteString
      }
      guard let document = PDFDocument(url: source), !document.isLocked,
        let page = document.page(at: 0)
      else {
        throw PdfThumbnailError.unreadable
      }
      let bounds = page.bounds(for: .mediaBox)
      guard bounds.width > 0, bounds.height > 0 else { throw PdfThumbnailError.unreadable }
      let scale = CGFloat(side) / max(bounds.width, bounds.height)
      // Pixels, not points: the caller asks for the size it shows times the
      // screen's scale.
      let format = UIGraphicsImageRendererFormat()
      format.scale = 1
      format.opaque = true
      let image = UIGraphicsImageRenderer(
        size: CGSize(width: bounds.width * scale, height: bounds.height * scale), format: format
      ).image { context in
        UIColor.white.setFill()
        context.fill(context.format.bounds)
        // PDFKit draws in PDF space (origin bottom-left).
        context.cgContext.translateBy(x: 0, y: context.format.bounds.height)
        context.cgContext.scaleBy(x: scale, y: -scale)
        page.draw(with: .mediaBox, to: context.cgContext)
      }
      guard let data = image.pngData() else { throw PdfThumbnailError.unreadable }
      try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
      try data.write(to: target, options: .atomic)
      return target.absoluteString
    }
  }
}

enum PdfThumbnailError: Error, CustomStringConvertible {
  case unreadable
  var description: String { "The PDF could not be read" }
}
