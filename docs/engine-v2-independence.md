# PharmaAI Engine V2 — independence contract

Default operation must not require Gemini, external AI, or a network connection for locally indexed products. Local OCR may use bundled ML models; generative AI is optional, opt-in and never an identity or clinical authority.

## Existing baseline
Reuse src/utils/drugIdentificationEngine.ts (smart, barcode, package, receipt and batch matching). server.ts currently calls Gemini in analyze-image, analyze-drugs and check-interactions. Preserve catalogue PR #11 and security/privacy PR #9; do not merge them as part of this migration.

## P0 implementation
- Expose existing deterministic identification functions through a separate local adapter; no cloud fallback by default.
- Return explicit unsupported/insufficient-evidence for unreadable images or missing clinical records. Never interpret missing interaction data as no interaction.
- Add local OCR and barcode adapters; isolate optional cloud provider behind explicit consent and configuration.
- Use versioned curated clinical rules with source, population, units and contraindications; no generated dosing.
- Preserve strength/form/ingredient conflicts as hard rejection gates; barcode match is not regulatory verification.
- Keep raw MANO images and provenance separate from reconstructed images; import only identity-reviewed records.

## Release gates
Run typecheck, full tests, build and formulary audit with GEMINI_API_KEY absent and outbound network blocked after dependencies are installed. Test unknown products, invalid GTIN, conflicting strengths, missing clinical evidence, and no outbound patient data. Benchmark real held-out Iranian packaging before claiming image recognition accuracy. No deployment until review and CI pass.

## Scope
This document is a migration contract, not evidence that local OCR, offline deployment or clinical validation is implemented.
