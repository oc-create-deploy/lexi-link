import XCTest
final class WhipPopUITests: XCTestCase {
 func testThreePlaygroundsAndDirectWhipBase() throws {
  continueAfterFailure = false
  let app = XCUIApplication(); app.launch()
  let tower = app.buttons.matching(NSPredicate(format: "label CONTAINS 'Tower Tumble'")).firstMatch
  XCTAssertTrue(tower.waitForExistence(timeout: 25))
  capture("01-menu")
  tower.tap(); sleep(2); capture("02-tower")
  // Real touchscreen event at the whip base, followed by a rapid upward swing.
  let frame = app.frame, scale = min(frame.width / 390, frame.height / 760)
  let ox = (frame.width - 390 * scale) / 2, oy = (frame.height - 760 * scale) / 2
  func point(_ x: CGFloat, _ y: CGFloat) -> XCUICoordinate {
   app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: ox + x * scale, dy: oy + y * scale))
  }
  point(195,620).press(forDuration: 0.1, thenDragTo: point(75,465), withVelocity: .fast, thenHoldForDuration: 0.05)
  sleep(1); capture("03-real-whip base-drag")
  app.buttons["Pause game"].tap()
  XCTAssertTrue(app.buttons["Keep playing"].waitForExistence(timeout:5))
  capture("04-paused")
  app.buttons["Back to playgrounds"].tap()
  app.buttons.matching(NSPredicate(format:"label CONTAINS 'Fruit Flurry'")).firstMatch.tap()
  sleep(2); capture("05-fruit")
  app.buttons["Pause game"].tap(); app.buttons["Back to playgrounds"].tap()
  app.buttons.matching(NSPredicate(format:"label CONTAINS 'Critter Rush'")).firstMatch.tap()
  sleep(2); capture("06-critters")
  app.buttons["Pause game"].tap(); app.buttons["Back to playgrounds"].tap()
  app.buttons["Settings"].tap()
  XCTAssertTrue(app.buttons["Done"].waitForExistence(timeout:5))
  XCTAssertTrue(app.buttons["Increase sensitivity"].exists)
  app.buttons["Increase sensitivity"].tap()
  XCTAssertTrue(app.descendants(matching:.any).matching(NSPredicate(format:"label CONTAINS %@", "−90%")).firstMatch.exists)
  capture("07-settings")
  app.buttons["Done"].tap()
  app.terminate(); app.launch()
  XCTAssertTrue(tower.waitForExistence(timeout:25))
  capture("08-relaunch")
 }
 func capture(_ name: String) {
  let attachment = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
  attachment.name = name; attachment.lifetime = .keepAlways; add(attachment)
 }
}
