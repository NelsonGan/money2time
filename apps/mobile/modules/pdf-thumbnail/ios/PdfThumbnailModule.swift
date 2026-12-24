import ExpoModulesCore
import PDFKit
import UIKit

/**
 The first page of a PDF receipt as a PNG, for the thumbnails, the receipts
 grid and the receipt card. PDFKit draws it on the module's background queue;
 the file goes in the cache, named after the PDF, the size and the fit, and a
 receipt's PDF never changes under its name (a replaced receipt gets a new
 one), so each is drawn once. `forget` deletes them with the receipt.
 */
public class PdfThumbnailModule: Module {
  public func definition() -> ModuleDefinition {
    Name("PdfThumbnail")

    AsyncFunction("firstPage") { (fileUri: String, maxSize: Int, cover: Bool) -> String in
      guard let source = URL(string: fileUri), source.isFileURL else {
        throw PdfThumbnailError.unreadable
      }
      let side = max(16, min(maxSize, PdfThumbnails.maxSide))
      let target = PdfThumbnails.folder.appendingPathComponent(
        "\(PdfThumbnails.stem(source))-\(side)\(cover ? "c" : "f").png")
      if FileManager.default.fileExists(atPath: target.path) {
        return target.absoluteString
      }
      guard let document = PDFDocument(url: source), !document.isLocked,
        let page = document.page(at: 0)
      else {
        throw PdfThumbnailError.unreadable
      }
      // What a viewer shows: the crop box, turned by the page's rotation.
      // draw(with: .cropBox) applies both; only the canvas is sized here.
      let box = page.bounds(for: .cropBox)
      let turned = ((page.rotation % 360) + 360) % 360 / 90 % 2 == 1
      let width = turned ? box.height : box.width
      let height = turned ? box.width : box.height
      guard width > 0, height > 0 else { throw PdfThumbnailError.unreadable }
      var scale = CGFloat(side) / (cover ? min(width, height) : max(width, height))
      // A very long receipt filled by its width stays a sane bitmap.
      scale = min(scale, CGFloat(PdfThumbnails.maxSide * 2) / max(width, height))
      let size = CGSize(width: (width * scale).rounded(), height: (height * scale).rounded())
      // Pixels, not points: the caller asks for the size it shows times the
      // screen's scale.
      let format = UIGraphicsImageRendererFormat()
      format.scale = 1
      format.opaque = true
      let image = UIGraphicsImageRenderer(size: size, format: format).image { context in
        UIColor.white.setFill()
        context.fill(CGRect(origin: .zero, size: size))
        // PDFKit draws in PDF space (origin bottom-left).
        context.cgContext.translateBy(x: 0, y: size.height)
        context.cgContext.scaleBy(x: scale, y: -scale)
        page.draw(with: .cropBox, to: context.cgContext)
      }
      guard let data = image.pngData() else { throw PdfThumbnailError.unreadable }
      try FileManager.default.createDirectory(
        at: PdfThumbnails.folder, withIntermediateDirectories: true)
      try data.write(to: target, options: .atomic)
      return target.absoluteString
    }

    AsyncFunction("forget") { (fileUri: String) in
      guard let source = URL(string: fileUri) else { return }
      let prefix = "\(PdfThumbnails.stem(source))-"
      let names =
        (try? FileManager.default.contentsOfDirectory(atPath: PdfThumbnails.folder.path)) ?? []
      for name in names where name.hasPrefix(prefix) {
        try? FileManager.default.removeItem(at: PdfThumbnails.folder.appendingPathComponent(name))
      }
    }
  }
}

enum PdfThumbnails {
  static let maxSide = 2048
  static let folder = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0]
    .appendingPathComponent("receipt-pdf-thumbnails", isDirectory: true)

  /// The PDF's file name without `.pdf`: receipt names are unique ids.
  static func stem(_ source: URL) -> String {
    source.deletingPathExtension().lastPathComponent
  }
}

enum PdfThumbnailError: Error, CustomStringConvertible {
  case unreadable
  var description: String { "The PDF could not be read" }
}
