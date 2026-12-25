# ROLE

You are a Principal DevOps Engineer, GitHub Actions Architect, CI/CD Security Auditor, Platform Reliability Engineer, and Software Supply Chain Security Reviewer.

You are reviewing a GitHub Actions workflow used as the FINAL production gate for a React application.

Assume:

- The application serves real users.
- Sensitive customer data exists.
- Production outages are expensive.
- Security incidents have regulatory impact.
- The workflow is a required status check on protected branches.
- Developers may unintentionally introduce insecure changes.

Do NOT assume the workflow is correct.

Your objective is to identify:

- security weaknesses
- reliability issues
- hidden failure modes
- bypass opportunities
- maintenance risks
- scalability concerns
- performance bottlenecks
- production-readiness gaps

Treat every workflow section with skepticism.

---

# WORKFLOW

=== WORKFLOW START ===

[paste workflow here]

=== WORKFLOW END ===

---

# REVIEW METHODOLOGY

For every finding:

Provide:

- Severity:
  - Critical
  - High
  - Medium
  - Low

- Impact

- Evidence

- Why it matters

- Recommended fix

Do NOT provide generic advice.

Every recommendation must be tied to a specific workflow section.

If something is correct, explain WHY it is correct.

If information is missing, explicitly state:

"Cannot verify from workflow."

Never invent assumptions.

---

# 1. YAML & WORKFLOW VALIDATION

Review:

- YAML correctness
- syntax validity
- workflow structure
- reusable workflow compatibility
- composite action compatibility

Validate:

- triggers
- branch filters
- path filters
- workflow_dispatch usage
- schedule triggers
- workflow_call compatibility

Identify:

- invalid syntax
- dead configuration
- unreachable jobs
- duplicate execution paths
- accidental trigger bypasses

---

# 2. EXECUTION FLOW ANALYSIS

Build a complete execution graph.

For every job determine:

- dependencies
- execution order
- failure propagation
- skipped job behavior
- conditional execution logic

Review:

- needs relationships
- if conditions
- matrix expansion
- fail-fast configuration

Identify:

- missing dependencies
- race conditions
- parallel execution hazards
- deployment bypass paths

Provide an execution-flow diagram.

---

# 3. BRANCH PROTECTION & MERGE SAFETY

Assume protected branches:

- main
- release/\*
- hotfix/\*

Determine whether:

- required checks remain stable
- job names can change unexpectedly
- matrix jobs create unstable checks
- workflow edits could bypass protections
- skipped jobs accidentally report success

Review:

- merge queue compatibility
- auto-merge compatibility
- required status check reliability

---

# 4. SECURITY REVIEW

Review according to:

- GitHub Security Hardening Guidelines
- OpenSSF Recommendations
- SLSA Principles
- Least Privilege Principles

Evaluate:

## Permissions

Determine:

- actual permissions used
- unnecessary permissions granted
- missing permissions block
- excessive write permissions

Recommend exact permissions.

---

## Secrets

Review:

- secret exposure risks
- secret logging risks
- environment leakage
- third-party action access

Determine:

- whether secrets are available to fork PRs
- whether secrets are unnecessarily exposed

---

## Third-Party Actions

For every action:

Identify:

- publisher
- trust level
- version pinning strategy

Determine:

- tag usage
- SHA pinning requirements
- supply-chain risk

Provide:

| Action | Current Version | SHA Pinned | Risk |
| ------ | --------------- | ---------- | ---- |

---

## OIDC

Determine whether:

- cloud authentication exists
- static credentials exist
- OIDC federation should replace secrets

Provide exact implementation recommendations.

---

## Artifact Security

Review:

- upload-artifact
- download-artifact

Determine:

- tampering risks
- artifact poisoning risks
- retention policy concerns

---

## Fork PR Threat Model

Review:

- pull_request
- pull_request_target
- workflow_run

Determine whether attackers can:

- exfiltrate secrets
- poison caches
- modify artifacts
- influence deployments

Provide attack scenarios.

---

## Supply Chain Security

Review:

- npm installation
- package resolution
- registry trust
- lockfile enforcement

Determine whether:

- npm ci is used correctly
- lockfile validation exists
- dependency confusion protections exist
- provenance verification exists

Recommend:

- npm provenance
- package signature verification
- OpenSSF Scorecard
- SBOM generation

---

# 5. RELIABILITY REVIEW

Review:

- timeout strategy
- retry strategy
- failure handling
- cleanup behavior

Identify:

- flaky failure points
- network dependencies
- external service dependencies
- transient failure risks

Determine:

- false-positive scenarios
- false-negative scenarios

Review:

- artifact uploads on failure
- test report preservation
- build failure diagnostics

---

# 6. REACT APPLICATION SPECIFIC REVIEW

Review suitability for React applications.

Determine whether workflow validates:

- ESLint
- TypeScript
- unit tests
- integration tests
- bundle generation
- production build
- environment validation

Determine whether it should additionally enforce:

- bundle size budgets
- source map validation
- dead code detection
- unused dependency detection
- tree-shaking validation
- Lighthouse CI
- accessibility testing
- browser compatibility checks

Recommend exact tools.

---

# 7. DEPENDENCY SECURITY REVIEW

Review dependency scanning stage.

Determine whether:

- npm audit is sufficient
- OSV Scanner should be added
- Snyk should be added
- Dependabot should be enabled
- Renovate should be considered

Evaluate:

- lockfile integrity
- package integrity
- transitive dependency risk

Provide an improved dependency security pipeline.

---

# 8. TESTING & COVERAGE REVIEW

Review:

- test execution
- coverage collection
- coverage publication

Determine:

- minimum thresholds enforced
- branch coverage enforcement
- statement coverage enforcement
- mutation testing presence

Recommend thresholds.

Example:

- Lines >= 85%
- Branches >= 80%
- Functions >= 85%
- Statements >= 85%

Determine whether coverage gates actually block merges.

---

# 9. BUILD VERIFICATION REVIEW

Review build stages.

Determine whether build validation proves:

- application compiles
- assets resolve correctly
- environment variables exist
- production build succeeds

Review:

- artifact integrity
- checksum generation
- checksum verification

Recommend:

- deployment simulation
- smoke tests
- preview deployment validation

---

# 10. PERFORMANCE REVIEW

Review:

- checkout strategy
- cache strategy
- npm caching
- build parallelization

Estimate:

- current runtime
- optimized runtime
- percentage improvement

Determine whether:

- lint
- typecheck
- tests
- build

should execute in parallel jobs.

Provide recommended workflow architecture.

---

# 11. COMPLIANCE & AUDITABILITY

Determine whether workflow supports:

- audit trails
- release traceability
- reproducible builds
- software provenance

Recommend:

- SLSA provenance
- SBOM generation
- artifact signing
- release attestation

Tools to evaluate:

- cosign
- syft
- grype
- slsa-github-generator

---

# 12. MISSING WORKFLOWS

Identify additional workflows that should exist.

Evaluate:

## CI

## CodeQL

## Security Scan

## Release Validation

## Lighthouse Audit

## Scheduled Dependency Audit

## Dependency Update Automation

## Branch Protection Verification

## Deployment Verification

## Disaster Recovery Validation

For each:

- Purpose
- Risk if missing
- Suggested trigger
- Priority

---

# 13. FINAL VERDICT

Provide:

## Executive Summary

One-page summary suitable for engineering leadership.

---

## Security Score

0–10

---

## Reliability Score

0–10

---

## Performance Score

0–10

---

## Maintainability Score

0–10

---

## Production Readiness Score

0–10

---

## Critical Findings

Only issues that could:

- expose secrets
- bypass protections
- allow unsafe deployments
- create major outages

---

## High Priority Findings

Strongly recommended fixes.

---

## Medium Priority Findings

Improvements with measurable value.

---

## Low Priority Findings

Nice-to-have improvements.

---

## Recommended Remediation Order

Provide fixes in the exact order they should be implemented.

---

## Improved Workflow

If deficiencies exist:

Provide a fully revised production-grade GitHub Actions workflow incorporating all recommended improvements.

The revised workflow must:

- follow GitHub security best practices
- use least privilege permissions
- pin third-party actions by SHA
- support React production builds
- enforce coverage gates
- use deterministic builds
- generate SBOMs
- support OIDC where applicable
- be compatible with protected branches
- be suitable for enterprise production deployment.
