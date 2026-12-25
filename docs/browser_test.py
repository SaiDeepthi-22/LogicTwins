from playwright.sync_api import sync_playwright
from pathlib import Path
import sys

with sync_playwright() as pl:
    b = pl.chromium.launch(executable_path=__import__("os").getenv("CHROMIUM_PATH"))
    for width in [1350, 390]:
        p = b.new_page(viewport=dict(width=width, height=940), reduced_motion="reduce")
        errors = []
        p.on("pageerror", lambda e: errors.append(e))
        p.set_default_timeout(3500)
        p.goto("http://127.0.0.1:" + sys.argv[1] + "/")

        def click(label):
            p.get_by_text(label, exact=True).first.click()

        def snap(name):
            p.wait_for_timeout(950)
            assert p.evaluate("document.body.scrollWidth") <= width
            p.screenshot(path="docs/screenshots/" + name + str(width) + ".png")
            print(name, width, p.evaluate("document.body.scrollWidth"))

        snap("home")
        click("Compare interpretations")
        p.get_by_text("Buy 4 notebooks", exact=True).wait_for()
        p.locator("#result").evaluate("(el)=>el.scrollIntoView({behavior:'instant'})")
        snap("result")
        click("Two each, four in total")
        click("Clarify message")
        p.locator("article").first.wait_for()
        assert "four notebooks" in p.locator("article").first.inner_text()
        snap("plan")
        click("Pass & play")
        for action in ["Hide answers & pass the device", "Reveal answers"]:
            for el in p.locator("main section:visible select").all():
                el.select_option(index=1)
            click(action)
        p.get_by_text("100% match").wait_for()
        click("Practice")
        click("Run both robots")
        click("Next example")
        snap("game")
        click("Progress")
        snap("stats")
        click("Settings")
        click("Simulator")
        click("Meeting")
        click("Compare interpretations")
        p.get_by_text("Meet at the gate at 5 pm").wait_for()
        p.locator("header select").select_option("te-IN")
        click("రెండు అర్థాలను పోల్చండి")
        p.get_by_role("button",name="ఒక్కొక్కరికి రెండు",exact=True).click()
        click("సందేశాన్ని స్పష్టం చేయండి")
        p.locator("article").first.wait_for()
        assert "నాలుగు" in p.locator("article").first.inner_text()
        assert not errors, errors
        p.close()
