"""End-to-end Playwright verification of Ground Truth Mastery modules:
- First Principles Part 2 (including clay block peel/keep fix)
- Second-Order Thinking Part 2 (all 5 stones, all 5 micro-toys, 14-rule guide, Pre-Mortem Brief workbench)
- Systems Thinking Part 2 (all 5 stones, all 5 micro-toys, 14-rule guide, Architecture Blueprint workbench)
- Edge cases: corrupt localStorage recovery, locked Part 2 guard, mobile 390x844 zero horizontal overflow
"""
import mimetypes
import os
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

PUBLIC_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "public"))
ORIGIN = "https://groundtruth.local"


def install_local_routes(context):
    def handle_route(route):
        parsed = urlparse(route.request.url)
        rel = parsed.path.lstrip("/") or "index.html"
        target = os.path.abspath(os.path.join(PUBLIC_DIR, rel))
        if not target.startswith(PUBLIC_DIR) or not os.path.isfile(target):
            route.fulfill(status=404, body="Not Found")
            return
        ctype, _ = mimetypes.guess_type(target)
        with open(target, "rb") as f:
            data = f.read()
        route.fulfill(status=200, content_type=ctype or "application/octet-stream", body=data)

    context.route(f"{ORIGIN}/**", handle_route)


def assert_no_overflow(page, label):
    metrics = page.evaluate(
        "() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth })"
    )
    assert metrics["sw"] <= metrics["iw"] + 1, (
        f"Horizontal overflow in {label}: scrollWidth={metrics['sw']} > innerWidth={metrics['iw']}"
    )


def solve_chain_rows(page, session_id):
    """Clicks through all 3 ripple rows (finding the correct option) + bottom lens + winning move."""
    for row_idx in range(3):
        buttons = page.locator("#so-chain-choices .chain-choice-btn")
        count = buttons.count()
        assert count == 3, f"{session_id} row {row_idx} expected 3 choices, got {count}"
        advanced = False
        for i in range(count):
            buttons.nth(i).click()
            # Check if we advanced
            pill = page.locator("#chain-step-pill").inner_text()
            if (row_idx < 2 and f"Row {row_idx + 2} of 3" in pill) or (
                row_idx == 2 and "3 of 3 mapped" in pill
            ):
                advanced = True
                break
        assert advanced, f"{session_id} failed to advance row {row_idx}"

    # Spotlight bottom row then advance to Move step
    page.locator("#btn-read-bottom-row").click()
    page.locator("#btn-read-bottom-row").click()
    assert page.locator("#view-move").is_visible(), f"{session_id} did not reach view-move"

    # Pick the winning move
    moves = page.locator("#move-choices .move-choice-btn")
    assert moves.count() == 3
    for i in range(3):
        moves.nth(i).click()
        if page.locator("#view-share").is_visible() or moves.nth(i).evaluate(
            "el => el.classList.contains('is-correct')"
        ):
            break
    page.locator("#view-share").wait_for(state="visible", timeout=3000)


def solve_iceberg_layers(page, session_id):
    """Clicks through all 3 iceberg layers + leverage zoom + winning move."""
    for layer_idx in range(3):
        buttons = page.locator("#sys-choices .chain-choice-btn")
        count = buttons.count()
        assert count == 3, f"{session_id} layer {layer_idx} expected 3 choices, got {count}"
        advanced = False
        for i in range(count):
            buttons.nth(i).click()
            pill = page.locator("#sys-step-pill").inner_text()
            if (layer_idx < 2 and f"Layer {layer_idx + 2} of 3" in pill) or (
                layer_idx == 2 and "3 of 3 layers" in pill
            ):
                advanced = True
                break
        assert advanced, f"{session_id} failed to advance layer {layer_idx}"

    page.locator("#btn-zoom-leverage").click()
    page.locator("#btn-zoom-leverage").click()
    assert page.locator("#view-move").is_visible(), f"{session_id} did not reach view-move"

    moves = page.locator("#move-choices .move-choice-btn")
    assert moves.count() == 3
    for i in range(3):
        moves.nth(i).click()
        if page.locator("#view-share").is_visible() or moves.nth(i).evaluate(
            "el => el.classList.contains('is-correct')"
        ):
            break
    page.locator("#view-share").wait_for(state="visible", timeout=3000)


def run_tests():
    base_url = f"{ORIGIN}/"
    errors = []

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(
            viewport={"width": 1440, "height": 900},
            reduced_motion="reduce",
        )
        install_local_routes(context)
        page = context.new_page()
        page.on("pageerror", lambda err: errors.append(f"pageerror: {err}"))
        page.on(
            "console",
            lambda msg: errors.append(f"console.error: {msg.text}")
            if msg.type == "error"
            else None,
        )

        # --- Edge Case 1: Corrupt localStorage recovery ---
        page.goto(base_url, wait_until="networkidle")
        page.evaluate("() => localStorage.setItem('gt-v4-sunlit', '{corrupt json')")
        page.reload(wait_until="networkidle")
        assert "Today's 2-Minute Session" in page.locator("#hero-heading").inner_text()
        print("PASS: Corrupt localStorage recovers cleanly to defaults")

        # --- Edge Case 2: Locked Part 2 state & duplicate completed IDs reset safely on load ---
        page.evaluate(
            """() => localStorage.setItem('gt-v4-sunlit', JSON.stringify({
                activeTopic: 'second-order',
                activeSoPart: 2,
                secondOrderUnlockedEarly: true,
                so2UnlockedEarly: false,
                completedSecondOrderIds: [
                    'so-and-then-what',
                    'so-and-then-what',
                    'so-and-then-what',
                    'so-and-then-what',
                    'so-and-then-what'
                ]
            }))"""
        )
        page.reload(wait_until="networkidle")
        assert page.locator("#hero-heading").inner_text() == "Second-Order Thinking"
        assert page.locator("#fp-part1-tab").get_attribute("aria-selected") == "true"
        assert "1/5" in page.locator("#fp-part1-count").inner_text()
        assert page.locator("#fp-part2-count").inner_text() == "Preview"
        print("PASS: Locked Part 2 state & duplicate completed IDs deduplicate and reset safely on reload")

        # --- Edge Case 3: Field Guide search input clears on Preview-Early unlock ---
        page.evaluate("() => localStorage.clear()")
        page.reload(wait_until="networkidle")
        page.locator("#guide-search-input").fill("stale_search_query")
        assert page.locator("#guide-search-clear").is_visible()
        page.locator("#fp-part2-tab").click()
        assert page.locator("#fp2-modal").is_visible()
        page.locator("#unlock-fp2-early-btn").click()
        assert page.locator("#guide-search-input").input_value() == ""
        assert page.locator("#guide-search-clear").is_hidden()
        assert page.locator("#hero-heading").inner_text() == "First Principles · Mastery"
        assert page.locator("#hero-art-frame").get_attribute("data-scene-mode") == "first-principles-part-2"
        print("PASS: Field Guide search clears cleanly on Preview-Early unlock")

        # --- Edge Case 4: ARIA radiogroup compliance check ---
        bad_radiogroups = page.evaluate(
            """() => Array.from(document.querySelectorAll('[role="radiogroup"]')).filter(
                rg => Array.from(rg.children).some(c => c.getAttribute('role') !== 'radio')
            ).map(rg => rg.id)"""
        )
        assert bad_radiogroups == [], f"Invalid role=radiogroup containers: {bad_radiogroups}"
        print("PASS: ARIA role=group / role=radiogroup semantics verified")

        # --- Test 1: First Principles Part 2 clay block peeling fix ---

        # Open FP2 Stone 1 and peel/keep all 5 blocks through to share card
        page.locator('[data-session-id="fp2-wright-number"]').first.click()
        assert page.locator("#fp2-frhg-box").is_visible()
        for _ in range(5):
            # Try Peel first; if nudge appears, click Keep
            before = page.locator("#blocks-remaining-pill").inner_text()
            page.locator("#btn-peel-habit").click()
            page.wait_for_timeout(120)
            if page.locator("#blocks-remaining-pill").inner_text() == before and page.locator("#view-peel").is_visible():
                page.locator("#btn-keep-fact").click()
                page.wait_for_timeout(120)
        page.locator("#view-move").wait_for(state="visible", timeout=3000)
        moves = page.locator("#move-choices .move-choice-btn")
        for i in range(3):
            moves.nth(i).click()
            if page.locator("#view-share").is_visible() or moves.nth(i).evaluate("el => el.classList.contains('is-correct')"):
                break
        page.locator("#view-share").wait_for(state="visible", timeout=3000)
        page.locator("#session-close-btn").click()
        assert "1/5" in page.locator("#fp-part2-count").inner_text()
        print("PASS: First Principles Part 2 block peeling + completion works end-to-end")

        # --- Test 2: Second-Order Part 2 Mastery full walkthrough ---
        page.locator("#topic-switcher-btn").click()
        page.locator("#topic-so-row").click()
        page.locator("#unlock-so-early-btn").click()
        assert page.locator("#hero-heading").inner_text() == "Second-Order Thinking"
        assert page.locator("#fp-part-switch").is_visible()
        page.locator("#fp-part2-tab").click()
        assert page.locator("#so2-modal").is_visible()
        page.locator("#unlock-so2-early-btn").click()

        assert page.locator("#hero-heading").inner_text() == "Second-Order · Mastery"
        assert page.locator("#hero-art-frame").get_attribute("data-scene-mode") == "second-order-part-2"
        assert page.locator("#guide-heading").inner_text() == "14-Rule Field Guide"

        so2_stones = [
            ("so2-haifa-daycare", "#so2-incentive-box"),
            ("so2-goodhart-wells", "#so2-goodhart-box"),
            ("so2-two-way-door", "#so2-door-box"),
            ("so2-chesterton-fence", "#so2-stakeholder-box"),
            ("so2-premortem-compound", "#so2-compound-box"),
        ]
        for sid, toy_sel in so2_stones:
            page.locator(f'[data-session-id="{sid}"]').first.click()
            assert page.locator(toy_sel).is_visible(), f"{sid} micro-toy {toy_sel} not visible"

            # Interact with each bespoke micro-toy
            if sid == "so2-haifa-daycare":
                default_note = page.locator("#so2-incentive-note").inner_text()
                for b in range(4):
                    page.locator("#so2-incentive-grid .mastery-lens-btn").nth(b).click()
                assert "4 / 4" in page.locator("#so2-incentive-count").inner_text()
                # Verify closing and re-opening resets micro-toy note cleanly (no stale note)
                page.locator("#session-close-btn").click()
                page.locator(f'[data-session-id="{sid}"]').first.click()
                assert page.locator("#so2-incentive-note").inner_text() == default_note
                assert "0 / 4" in page.locator("#so2-incentive-count").inner_text()
                for b in range(4):
                    page.locator("#so2-incentive-grid .mastery-lens-btn").nth(b).click()
            elif sid == "so2-goodhart-wells":
                for b in range(3):
                    page.locator("#so2-goodhart-cards .limit-branch").nth(b).click()
                assert "3 / 3" in page.locator("#so2-goodhart-count").inner_text()
            elif sid == "so2-two-way-door":
                rows = page.locator("#so2-door-list .frhg-item")
                for r in range(rows.count()):
                    pills = rows.nth(r).locator(".frhg-pill")
                    pills.nth(0).click()
                    if not rows.nth(r).evaluate("el => el.classList.contains('is-solved')"):
                        pills.nth(1).click()
                assert "4 / 4" in page.locator("#so2-door-count").inner_text()
            elif sid == "so2-chesterton-fence":
                for b in range(4):
                    page.locator("#so2-stakeholder-grid .mastery-lens-btn").nth(b).click()
                assert "4 / 4" in page.locator("#so2-stakeholder-count").inner_text()
            elif sid == "so2-premortem-compound":
                page.locator("#so2-compound-slider").fill("2")
                page.locator("#so2-compound-slider").dispatch_event("input")
                assert "+2% / wk" in page.locator("#so2-compound-pill").inner_text()

            solve_chain_rows(page, sid)
            page.locator("#session-close-btn").click()

        assert "5/5" in page.locator("#fp-part2-count").inner_text()
        print("PASS: All 5 Second-Order Part 2 Mastery stones + micro-toys verified")

        # Test SO2 Field Guide (spotlight, filter, search, flip, save, PNG share, Apply banner)
        page.locator("#spotlight-reveal-btn").click()
        assert page.locator("#spotlight-rule-panel").is_visible()
        with page.expect_download() as dl_info:
            page.locator("#spotlight-share-btn").click()
        assert dl_info.value.suggested_filename.startswith("ground-truth-second-order-part-2-rule-")
        page.locator("#spotlight-apply-btn").click()
        assert page.locator("#apply-so2-modal").is_visible()
        assert page.locator("#apply-so2-rule-banner").is_visible()
        page.locator("#apply-so2-close-btn").click()
        page.locator("#spotlight-save-btn").click()
        assert "1 saved" in page.locator("#guide-saved-stat-text").inner_text()
        page.locator('[data-guide-filter="doors"]').click()
        assert page.locator("#guide-grid .rule-card").count() == 5
        page.locator("#guide-grid .rule-card .rule-face-front").first.click()
        assert page.locator("#guide-grid .rule-card").first.evaluate(
            "el => el.classList.contains('is-flipped')"
        )
        page.locator('[data-guide-filter="all"]').click()

        # Test SO2 Decision Pre-Mortem Brief Workbench (validation + starter + save + remove)
        page.locator("#apply-work-btn").click()
        assert page.locator("#apply-so2-modal").is_visible()
        page.locator("#apply-so2-next-1").click()
        assert page.locator("#apply-so2-error-1").is_visible()
        page.locator("#apply-so2-starters .starter-chip").first.click()
        page.locator("#apply-so2-next-1").click()
        assert page.locator("#apply-so2-step-2").is_visible()
        page.locator("#apply-so2-next-2").click()
        assert page.locator("#apply-so2-step-3").is_visible()
        page.locator("#apply-so2-save-btn").click()
        assert not page.locator("#apply-so2-modal").is_visible()
        assert "1 saved" in page.locator("#saved-count").inner_text()
        assert "Copy Brief" in page.locator("#saved-list").inner_text()
        page.locator("#saved-list .saved-delete-btn").first.click()
        assert page.locator("#saved-peels").is_hidden()
        print("PASS: Second-Order Part 2 Field Guide & Decision Pre-Mortem Brief workbench verified")

        # --- Test 3: Systems Thinking Part 2 Mastery full walkthrough ---
        page.locator("#topic-switcher-btn").click()
        page.locator("#topic-sys-row").click()
        page.locator("#unlock-sys-early-btn").click()
        assert page.locator("#hero-heading").inner_text() == "Systems Thinking"
        assert page.locator("#fp-part-switch").is_visible()
        page.locator("#fp-part2-tab").click()
        assert page.locator("#sys2-modal").is_visible()
        page.locator("#unlock-sys2-early-btn").click()

        assert page.locator("#hero-heading").inner_text() == "Systems Thinking · Mastery"
        assert page.locator("#hero-art-frame").get_attribute("data-scene-mode") == "systems-thinking-part-2"
        assert page.locator("#guide-heading").inner_text() == "14-Rule Field Guide"

        sys2_stones = [
            ("sys2-yellowstone-wolves", "#sys2-keystone-box"),
            ("sys2-beer-game", "#sys2-delay-box"),
            ("sys2-shifting-burden", "#sys2-archetype-box"),
            ("sys2-tragedy-commons", "#sys2-commons-box"),
            ("sys2-meadows-leverage", "#sys2-meadows-box"),
        ]
        for sid, toy_sel in sys2_stones:
            page.locator(f'[data-session-id="{sid}"]').first.click()
            assert page.locator(toy_sel).is_visible(), f"{sid} micro-toy {toy_sel} not visible"

            if sid == "sys2-yellowstone-wolves":
                page.locator("#sys2-keystone-grid .mastery-lens-btn.is-keystone").click()
                assert "Keystone found" in page.locator("#sys2-keystone-count").inner_text()
            elif sid == "sys2-beer-game":
                page.locator("#sys2-delay-modes .delay-mode-btn.is-damped").click()
                assert "15% calm band" in page.locator("#sys2-delay-pill").inner_text()
            elif sid == "sys2-shifting-burden":
                for b in range(3):
                    page.locator("#sys2-archetype-cards .limit-branch").nth(b).click()
                assert "3 / 3" in page.locator("#sys2-archetype-count").inner_text()
            elif sid == "sys2-tragedy-commons":
                for _ in range(4):
                    page.locator("#btn-sys2-add-sync").click()
                assert "28%" in page.locator("#sys2-commons-pct").inner_text()
                page.locator("#btn-sys2-commons-rule").click()
                assert "76%" in page.locator("#sys2-commons-pct").inner_text()
                # Verify adding sync while Commons Rule is active gives clear absorbed feedback
                page.locator("#btn-sys2-add-sync").click()
                assert "batched" in page.locator("#sys2-commons-sub").inner_text().lower()
                assert "76%" in page.locator("#sys2-commons-pct").inner_text()
            elif sid == "sys2-meadows-leverage":
                for b in range(6):
                    page.locator("#sys2-meadows-rungs .meadows-rung").nth(b).click()
                assert "6 / 6" in page.locator("#sys2-meadows-count").inner_text()

            solve_iceberg_layers(page, sid)
            page.locator("#session-close-btn").click()

        assert "5/5" in page.locator("#fp-part2-count").inner_text()
        print("PASS: All 5 Systems Thinking Part 2 Mastery stones + micro-toys verified")

        # Test SYS2 Field Guide & Architecture Blueprint Workbench
        page.locator("#guide-search-input").fill("Meadows")
        assert page.locator("#guide-grid .rule-card").count() >= 1
        page.locator("#guide-search-clear").click()

        page.locator("#apply-personal-btn").click()
        assert page.locator("#apply-sys2-modal").is_visible()
        page.locator("#apply-sys2-next-1").click()
        assert page.locator("#apply-sys2-error-1").is_visible()
        page.locator("#apply-sys2-starters .starter-chip").first.click()
        page.locator("#apply-sys2-next-1").click()
        assert page.locator("#apply-sys2-step-2").is_visible()
        page.locator("#apply-sys2-next-2").click()
        assert page.locator("#apply-sys2-step-3").is_visible()
        page.locator("#apply-sys2-save-btn").click()
        assert not page.locator("#apply-sys2-modal").is_visible()
        assert "1 saved" in page.locator("#saved-count").inner_text()
        assert "Copy Blueprint" in page.locator("#saved-list").inner_text()
        print("PASS: Systems Thinking Part 2 Field Guide & Architecture Blueprint workbench verified")

        # --- Test 4: Natural 5/5 Part 1 Unlock Flows (SO1 -> SO2 and SYS1 -> SYS2) ---
        page.evaluate(
            """() => localStorage.setItem('gt-v4-sunlit', JSON.stringify({
                activeTopic: 'second-order',
                activeSoPart: 1,
                secondOrderUnlockedEarly: true,
                so2UnlockedEarly: false,
                completedSecondOrderIds: ['so-and-then-what','so-side-effects','so-ten-ten-ten','so-anna-raise']
            }))"""
        )
        page.reload(wait_until="networkidle")
        assert page.locator("#fp-part2-count").inner_text() == "Preview"
        page.locator('[data-session-id="so-tom-sale"]').first.click()
        solve_chain_rows(page, "so-tom-sale")
        with page.expect_download() as dl_session:
            page.locator("#save-png-btn").click()
        assert dl_session.value.suggested_filename == "ground-truth-so-tom-sale.png"
        page.locator("#next-session-btn").click()
        assert page.locator("#fp-part2-count").inner_text() == "0/5"
        assert page.locator("#portal-pill").inner_text() == "Open"
        page.locator("#next-portal-btn").click()
        assert page.locator("#hero-heading").inner_text() == "Second-Order · Mastery"

        page.evaluate(
            """() => localStorage.setItem('gt-v4-sunlit', JSON.stringify({
                activeTopic: 'systems-thinking',
                activeSysPart: 1,
                activeSoPart: 2,
                activeFpPart: 2,
                fp2UnlockedEarly: true,
                secondOrderUnlockedEarly: true,
                so2UnlockedEarly: true,
                systemsUnlockedEarly: true,
                sys2UnlockedEarly: false,
                completedSystemsIds: ['sys-tom-pay-rise','sys-credit-card-gap','sys-kitchen-grill','sys-six-step-habit']
            }))"""
        )
        page.reload(wait_until="networkidle")
        assert page.locator("#fp-part2-count").inner_text() == "Preview"
        page.locator('[data-session-id="sys-anna-projects"]').first.click()
        solve_iceberg_layers(page, "sys-anna-projects")
        page.locator("#next-session-btn").click()
        assert page.locator("#fp-part2-count").inner_text() == "0/5"
        assert page.locator("#portal-pill").inner_text() == "Open"
        page.locator("#next-portal-btn").click()
        assert page.locator("#hero-heading").inner_text() == "Systems Thinking · Mastery"
        print("PASS: Natural 5/5 Part 1 completion unlocks SO2 & SYS2 tabs and Portal Stones + session PNG export")

        # --- Test 5: Normal-motion WebGL-unavailable fallback produces ZERO console errors ---
        normal_ctx = browser.new_context(viewport={"width": 1440, "height": 900}, reduced_motion="no-preference")
        install_local_routes(normal_ctx)
        normal_page = normal_ctx.new_page()
        normal_errs = []
        normal_page.on("pageerror", lambda err: normal_errs.append(f"pageerror: {err}"))
        normal_page.on(
            "console",
            lambda msg: normal_errs.append(f"console.error: {msg.text}") if msg.type == "error" else None,
        )
        normal_page.goto(base_url, wait_until="networkidle")
        normal_page.wait_for_timeout(400)
        assert not normal_errs, f"Normal-motion fallback emitted console/page errors: {normal_errs}"
        normal_ctx.close()
        print("PASS: Normal-motion WebGL-unavailable fallback produces ZERO console/page errors")

        # --- Test 6: Mobile 390x844 Zero Horizontal Overflow across all Part 2 studios ---
        page.set_viewport_size({"width": 390, "height": 844})
        page.wait_for_timeout(150)
        assert_no_overflow(page, "Systems Part 2 mobile")

        page.locator("#topic-switcher-btn").click()
        page.locator("#topic-so-row").click()
        page.wait_for_timeout(150)
        assert_no_overflow(page, "Second-Order Part 2 mobile")

        page.locator('[data-session-id="so2-two-way-door"]').first.click()
        page.wait_for_timeout(150)
        assert_no_overflow(page, "Second-Order Part 2 session modal mobile")
        page.keyboard.press("Escape")

        page.locator("#topic-switcher-btn").click()
        page.locator("#topic-fp-row").click()
        page.wait_for_timeout(150)
        assert_no_overflow(page, "First Principles Part 2 mobile")
        print("PASS: Mobile 390x844 zero horizontal overflow verified across all Part 2 studios")

        browser.close()

    assert not errors, f"Runtime console/page errors detected:\n" + "\n".join(errors)
    print("\nAll Playwright Mastery E2E checks passed with ZERO console/page errors!")


if __name__ == "__main__":
    run_tests()
