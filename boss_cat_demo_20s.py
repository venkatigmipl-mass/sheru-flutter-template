from manim import *

class BossCatDemo20s(Scene):
    def construct(self):
        # Dark studio background matching Boss Cat
        self.camera.background_color = "#05070e"

        # Right-side positioning (leaves LEFT side open for Boss Cat in CapCut!)
        RX = 2.6

        # ── [0:00 - 0:04] HOOK ──
        h1 = Text("$75,000 SALARY?", font_size=40, weight=BOLD, color=WHITE).move_to([RX, 1.0, 0])
        h2 = Text("Not what you think.", font_size=28, color="#f43f5e").next_to(h1, DOWN, buff=0.35)
        h_box = SurroundingRectangle(h1, color="#facc15", buff=0.2, corner_radius=0.12)

        self.play(Write(h1), Create(h_box), run_time=0.8)
        self.play(FadeIn(h2, shift=UP * 0.2), run_time=0.6)
        self.wait(1.8)
        self.play(FadeOut(VGroup(h1, h2, h_box)), run_time=0.5)

        # ── [0:04 - 0:11] CALIFORNIA vs TEXAS BARS ──
        t_head = Text("Monthly Left After Tax & Rent", font_size=26, weight=BOLD, color="#38bdf8").move_to([RX, 2.2, 0])
        base = Line([RX - 2.6, -1.6, 0], [RX + 2.6, -1.6, 0], color="#475569", stroke_width=4)

        ca_bar = Rectangle(width=1.4, height=1.5, fill_color="#f43f5e", fill_opacity=1, stroke_width=0)
        ca_bar.move_to([RX - 1.2, -1.6 + 0.75, 0])
        ca_val = Text("~$1,200", font_size=28, weight=BOLD, color="#fb7185").next_to(ca_bar, UP, buff=0.2)
        ca_lbl = Text("California", font_size=22, color="#cbd5e1").next_to([RX - 1.2, -1.6, 0], DOWN, buff=0.25)

        tx_bar = Rectangle(width=1.4, height=3.0, fill_color="#10b981", fill_opacity=1, stroke_width=0)
        tx_bar.move_to([RX + 1.2, -1.6 + 1.5, 0])
        tx_val = Text("~$2,600", font_size=28, weight=BOLD, color="#34d399").next_to(tx_bar, UP, buff=0.2)
        tx_lbl = Text("Texas", font_size=22, color="#cbd5e1").next_to([RX + 1.2, -1.6, 0], DOWN, buff=0.25)

        self.play(Write(t_head), Create(base), run_time=0.6)
        self.play(GrowFromEdge(ca_bar, DOWN), FadeIn(ca_lbl), run_time=0.8)
        self.play(Write(ca_val), run_time=0.5)
        self.wait(0.8)
        self.play(GrowFromEdge(tx_bar, DOWN), FadeIn(tx_lbl), run_time=0.8)
        self.play(Write(tx_val), run_time=0.5)
        self.wait(2.2)

        self.play(FadeOut(VGroup(t_head, base, ca_bar, ca_val, ca_lbl, tx_bar, tx_val, tx_lbl)), run_time=0.5)

        # ── [0:11 - 0:16] DIFFERENCE CALLOUT ──
        d1 = Text("+$1,400 / MONTH", font_size=42, weight=BOLD, color="#10b981").move_to([RX, 0.7, 0])
        d2 = Text("That's ~$16,800 MORE a year!", font_size=24, color="#facc15").next_to(d1, DOWN, buff=0.4)
        self.play(FadeIn(d1, scale=0.8), run_time=0.7)
        self.play(Write(d2), run_time=0.7)
        self.wait(2.6)
        self.play(FadeOut(VGroup(d1, d2)), run_time=0.5)

        # ── [0:16 - 0:20] CTA ──
        c1 = Text("Follow the Real Math.", font_size=34, weight=BOLD, color=WHITE).move_to([RX, 0.4, 0])
        c2 = Text("Subscribe for more", font_size=24, color="#38bdf8").next_to(c1, DOWN, buff=0.35)
        self.play(Write(c1), FadeIn(c2, shift=UP * 0.2), run_time=0.8)
        self.wait(2.2)
