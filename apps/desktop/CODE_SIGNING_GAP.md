# Code Signing — Gap Documentation

Status as of 2026-05-21. Per OPERATING_PRINCIPLES.md, code signing failures
are **blockers**, not warnings. This document records exactly what is missing
and what is required to unblock notarization and signing.

---

## macOS — Apple Developer ID + Notarization

### Status: BLOCKED — no Apple Developer Program enrollment

**What is required:**
1. An Apple Developer Program membership (USD 99/year) enrolled under the
   company name "Halftone" (or the legal entity that will distribute the app).
   Enrollment URL: https://developer.apple.com/programs/enroll/

2. A **Developer ID Application** certificate generated in Xcode or
   https://developer.apple.com/account/resources/certificates/list.
   This certificate must be exported as a .p12 bundle (with a password).

3. An **App-specific password** for the Apple ID that will submit the app to
   Apple's notarization service (https://appleid.apple.com → Security →
   App-Specific Passwords).

4. The Apple Team ID (visible in the Apple Developer portal under
   Membership → Team ID).

**GitHub Secrets required** (set in the repo's Settings → Secrets and variables → Actions):

| Secret name | Value |
|---|---|
| `APPLE_CERTIFICATE` | Base64-encoded .p12 file: `base64 -i certificate.p12 \| pbcopy` |
| `APPLE_CERTIFICATE_PASSWORD` | The password used when exporting the .p12 |
| `APPLE_SIGNING_IDENTITY` | The certificate's Common Name, e.g. `Developer ID Application: Halftone Inc (TEAM_ID)` |
| `APPLE_ID` | The Apple ID email used to log in to the developer portal |
| `APPLE_PASSWORD` | The app-specific password generated above |
| `APPLE_TEAM_ID` | 10-character Team ID from the Apple Developer portal |
| `KEYCHAIN_PASSWORD` | Any random string; used to create the CI keychain |

**What happens without these secrets:**
- CI will build the .dmg but it will be **unsigned and unnotarized**.
- macOS Gatekeeper will block the app with a "malicious software" warning on
  first launch.
- Users will need to right-click → Open, or disable Gatekeeper, to run it.
- This is acceptable for internal testing only. Public distribution requires
  notarization. Apple's notarization service typically responds in < 2 minutes.

**Unblocking steps:**
1. Enroll in the Apple Developer Program (3–5 business days for approval).
2. Create the Developer ID Application certificate.
3. Export as .p12, base64-encode, store in GitHub Secrets.
4. Set all 7 secrets listed above.
5. Push a new version tag — the CI will notarize and staple automatically via
   `tauri-apps/tauri-action` (which wraps `xcrun notarytool`).

---

## Windows — EV Code Signing Certificate

### Status: BLOCKED — no EV certificate enrolled

**What is required:**
An Extended Validation (EV) code signing certificate from a Microsoft-trusted
Certificate Authority. EV certs provide immediate SmartScreen reputation
(unsigned or OV-cert binaries trigger "Windows protected your PC" on every
install until the binary gains download reputation, which can take weeks).

Recommended CAs (as of 2026):
- **DigiCert** — most common for CI/CD; supports Azure Trusted Signing
- **Sectigo** — competitive pricing
- **GlobalSign**

**EV cert purchase process (DigiCert example):**
1. Purchase at https://www.digicert.com/signing/code-signing-certificates
2. Choose "EV Code Signing" (not standard OV — only EV grants immediate SmartScreen trust)
3. Complete business verification (takes 1–5 business days; requires legal entity docs)
4. Issue the certificate in Azure Trusted Signing (recommended for CI, no hardware token needed)

**Azure Trusted Signing setup (recommended for GitHub Actions):**

Instead of a hardware HSM token (which cannot run in CI), configure the cert
via Azure Trusted Signing:
1. Create an Azure Trusted Signing account (https://aka.ms/trustedsigning)
2. Enroll with your EV cert
3. Create a Service Principal with signing permissions
4. Set the following GitHub Secrets:

| Secret name | Value |
|---|---|
| `AZURE_TENANT_ID` | Azure AD tenant ID |
| `AZURE_CLIENT_ID` | Service principal client ID |
| `AZURE_CLIENT_SECRET` | Service principal client secret |

Then update `.github/workflows/release-desktop.yml` to uncomment the Azure
signing lines (see the `build-windows-x64` job).

Tauri 2 supports Azure Trusted Signing natively via the
`tauri-plugin-azure-trusted-signing` path (or via `signtool.exe` invocation).

**What happens without these secrets:**
- CI builds a valid unsigned .msi.
- Windows SmartScreen shows "Windows protected your PC — publisher unknown"
  on every install.
- Users must click "More info → Run anyway" to proceed.
- Acceptable for internal testing. Unacceptable for public distribution.

---

## Auto-updater signing keys

The Tauri Updater requires a **signing keypair** separate from the code signing
certs above. This is a different key — it signs the update manifest so the
app can verify that updates come from us.

Generate the keypair once:
```bash
pnpm tauri signer generate -w ~/.tauri/halftone.key
```

This prints the public key. Replace `HALFTONE_UPDATER_PUBKEY` in
`apps/desktop/src-tauri/tauri.conf.json` with the actual public key value.

Store the private key in GitHub Secrets:

| Secret name | Value |
|---|---|
| `TAURI_SIGNING_PRIVATE_KEY` | Contents of `~/.tauri/halftone.key` |
| `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` | Password you chose during `signer generate` |

These are already wired into the CI workflow via `env:` at the top of the file.

---

## Auto-updater keypair — generated 2026-05-21

The Tauri updater signing keypair was generated with:

```bash
pnpm tauri signer generate -w ~/.tauri/halftone.key -p "halftone-builder" --force --ci
```

- **Private key location:** `~/.tauri/halftone.key` (keep it secret — never commit this file)
- **Public key location:** `~/.tauri/halftone.key.pub`
- **Public key value** (already written to `apps/desktop/src-tauri/tauri.conf.json` under `plugins.updater.pubkey`):
  ```
  dW50cnVzdGVkIGNvbW1lbnQ6IG1pbmlzaWduIHB1YmxpYyBrZXk6IDUyODhCNDBCM0NDNjc4NkEKUldScWVNWThDN1NJVW0zNEhSYmJJdE5TRUJGVHFnVHc2N1hnVW9mcUk5dURzajd5SlFicDUwMlIK
  ```

### CI secrets required for signed updates

For GitHub Actions to sign update artifacts, base64-encode the private key and add it as a secret:

```bash
# Get base64 value to paste into GitHub secret
base64 -i ~/.tauri/halftone.key | pbcopy
```

| Secret name | Value |
|---|---|
| `TAURI_SIGNING_PRIVATE_KEY` | Base64-encoded contents of `~/.tauri/halftone.key` |
| `TAURI_SIGNING_PASSWORD` | `halftone-builder` (the password used during key generation) |

These secrets are already referenced in `.github/workflows/release-desktop.yml` under `env:`.

---

## Summary table

| Gate | Status | Blocker |
|---|---|---|
| macOS unsigned build | ✅ Works | — |
| macOS signed + notarized | ❌ Blocked | Apple Developer Program enrollment |
| Windows unsigned build | ✅ Works | — |
| Windows EV signed | ❌ Blocked | EV cert purchase + Azure Trusted Signing setup |
| Auto-updater key pair | ❌ Blocked | Run `pnpm tauri signer generate`; store in secrets |
| Linux .deb + .AppImage | ✅ Works | No signing required |

**Estimated unblocking time once started:**
- Apple: 3–5 business days (enrollment approval)
- Windows EV: 1–5 business days (business verification)
- Auto-updater keypair: 10 minutes
