# MeeM Space — MY 2027 Vision Board (Phase 1)

    npm install
    npm run dev      # local preview
    npm run build    # one self-contained file: dist/index.html
    npm test         # price, capacity and phone rules

## Images
Put the original files in src/assets/uploads/ (jpg, png or webp), then rebuild.
They are shown uncropped and unfiltered.

- poster  : New Year Pop-up poster
- matcha  : Matcha Uji photo
- qr      : Vietcombank QR (scan-test after building)
- hero    : real vision board photo

## Phase 2
- src/lib/bookingService.ts: connect to Google Apps Script, set IS_DEMO = false.
- Delete src/data/demoBookings.ts.
- The script must re-check capacity under LockService, recompute prices and create the booking code.
- Show the returned booking code in the payment note and rewrite the "not sent" screen.
