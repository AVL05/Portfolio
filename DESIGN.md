---
name: Alex Vicente Portfolio
description: Dark portfolio with wide Archivo headlines, a lime accent and an interactive photographic cover
colors:
  background: "#090b0c"
  surface: "#101517"
  foreground: "#f8f9f4"
  foreground-soft: "#bcc5c2"
  muted: "#9aa6a3"
  primary: "#c5ff3b"
  on-primary: "#090b0c"
  border: "#263032"
  control-border: "#56676a"
  destructive: "#ff9f8f"
  subtle-border: "#20282a"
  panel-border: "#2b3638"
  window-dot: "#46565a"
  raised-surface: "#13181a"
  code-surface: "#050607"
  architecture-text: "#dfe6e3"
  code-text: "#dfffa0"
typography:
  display:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(36px, 5.5vw, 72px)"
    fontWeight: 900
    lineHeight: 1
  body:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  pill: "999px"
  tab: "14px"
  portrait: "20px"
spacing:
  content-width: "1280px"
  gutter: "clamp(20px, 4vw, 48px)"
  header: "70px"
  target: "44px"
---

# Design System

## Overview

The approved reference is `artifacts/rediseno/referencia/maqueta.dc.html`. The home pairs the outlined surname and lime accent with a portrait and a facial mesh that visitors can reveal.

## Colors

The site uses one dark theme across the home, legal pages, 404, error page, Open Graph image and manifest. Lime marks primary actions, selected states and focus. Focus rings on lime use the dark background color.

## Typography

Archivo and JetBrains Mono are self-hosted with `next/font`. Large uppercase headings and the wordmark use Archivo’s width axis at 115–125%. JetBrains Mono marks dates, project details and short interface labels.

## Layout

- The header is fixed. At 940 px and below, it hides inline navigation and keeps the palette, language link and 30-second overview. The scroll bar at its lower edge shows page progress.
- The hero pairs copy and actions with a portrait displayed at up to 440 px. The technology band is followed by projects, process, experience and education, contact, and the footer.
- At 760 px and below, the main grids stack. Narrow screens further reduce the display sizes where needed for reflow.

## Components

- The palette and 30-second overview use native dialogs and close with Escape. Focus returns to the opening control or the element focused before invoking the palette with Ctrl+K / ⌘K. The overview’s contact link instead focuses the contact heading.
- Featured projects use keyboard-operated tabs, a screenshot view and interactive architecture. Stacked tabs support vertical arrows. Secondary projects stay visible. On desktops the floating preview opens on mouse hover or keyboard focus, remains open while hovered and closes with Escape.
- The technology band has a visible pause control. Reduced motion shows a static band and removes entrance animation and project tilt. Touch input skips cursor lighting, tilt and the floating preview. The full-mesh button works on touch and with the keyboard.
- Contact offers three message topics, an email preview, copying and profile links, and the contact form. Form errors use text. The footer links to the legal page for the active language.

## Do's and Don'ts

- Keep one main heading, include López in its accessible name, preserve section anchors and show a keyboard skip link.
- Give interactive controls at least 44 px and keep a visible focus ring.
- Keep theme controls out of the header and palette. Keep the portfolio content readable independently of entrance motion.
