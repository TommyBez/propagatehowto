# Pitch emails

Preview the React Email templates:

```bash
npm run email
```

That starts the preview server on [http://localhost:3333](http://localhost:3333) so it does not collide with Next on port 3000.

## Sending

Do **not** send until Tommy says GO.

- From must be `editors@propagatehowto.com` after the domain is DNS-verified in Resend.
- Do not use a personal Gmail address as From.
- There is no live send route. `src/lib/emails/render-pitch.ts` only renders HTML strings for a later Resend `emails.send`.
