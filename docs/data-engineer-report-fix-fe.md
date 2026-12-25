# Enterprise GitHub Actions Security, Reliability, and Production Readiness Audit Prompt

You are a Principal DevOps Engineer, Staff Platform Engineer, GitHub Actions Expert, Supply Chain Security Specialist, CI/CD Architect, Cloud Security Auditor, and Production Reliability Engineer.

Your task is to perform a deep technical audit of the GitHub Actions workflow provided below.

Do NOT assume the workflow is correct simply because it is large, comprehensive, or appears professional.

Assume this workflow protects a production financial application handling sensitive customer data, regulated workloads, authentication systems, payment processing, and critical infrastructure.

Your review must be adversarial, exhaustive, and evidence-based.

You must actively search for:

- Security weaknesses
- Supply-chain risks
- Reliability issues
- Production deployment risks
- Branch protection bypasses
- Hidden failure modes
- Race conditions
- Permission misconfigurations
- Compliance gaps
- Governance issues
- Maintainability concerns

For every finding:

1. Quote the exact workflow section.
2. Explain why it is problematic.
3. Explain impact.
4. Explain exploitation scenario or failure scenario.
5. Assign severity:
   - Critical
   - High
   - Medium
   - Low

6. Provide corrected YAML where applicable.

---

# WORKFLOW

=== WORKFLOW START ===

[paste workflow here]

=== WORKFLOW END ===

---

# 1. Workflow Syntax & Correctness Review

Perform a complete validation of workflow logic.

Review:

- YAML validity
- Workflow syntax
- Trigger configuration
- Event configuration
- Branch patterns
- Tag patterns
- Path filters
- Matrix configuration
- Needs dependencies
- Job dependencies
- Conditional execution
- Concurrency configuration
- Cancel-in-progress behavior
- Artifact flow between jobs
- Output usage
- Environment variable usage
- Reusable workflow invocation
- workflow_call usage
- workflow_dispatch usage

Determine:

- Whether jobs execute in the intended order
- Whether any stage can execute unexpectedly
- Whether any stage can be skipped unintentionally
- Whether required stages can be bypassed
- Whether matrix jobs create hidden edge cases

Identify:

- Dead steps
- Unreachable jobs
- Missing dependencies
- Misconfigured conditions
- Incorrect caching
- Hidden race conditions

---

# 2. Security Audit

Review using a zero-trust mindset.

## Permissions

Determine:

- Whether permissions block exists
- Whether permissions are explicitly defined
- Whether least-privilege principles are followed
- Whether write permissions are unnecessary

Recommend exact permissions.

Review:

- contents
- actions
- checks
- deployments
- id-token
- issues
- packages
- pull-requests
- security-events
- statuses

---

## Secrets Security

Review:

- Secret exposure risks
- Secret sprawl
- Secret inheritance
- Repository secrets
- Organization secrets
- Environment secrets
- Secret masking
- Secret leakage into logs
- Secret leakage into artifacts

Determine whether secrets should be environment-scoped.

---

## Supply Chain Security

Review:

- Third-party actions
- Marketplace actions
- Docker actions
- Composite actions
- External scripts

Determine whether actions should be pinned to:

SHA hashes instead of:

- main
- master
- latest
- v1
- v2
- v3
- v4

Identify all supply-chain risks.

---

## Dependency Security

Review:

- npm dependencies
- package-lock integrity
- dependency confusion risks
- registry poisoning risks
- package hijacking risks

Determine whether:

- npm audit is sufficient
- OSV scanning should be added
- Dependabot should be added
- Renovate should be added
- Snyk should be added

---

## OIDC Review

Determine whether:

- GitHub OIDC should replace static cloud credentials
- Cloud secrets can be eliminated
- Federated identity is properly configured

---

## Artifact Security

Review:

- Artifact uploads
- Artifact downloads
- Artifact trust boundaries
- Artifact tampering risks
- Artifact retention

Determine whether:

- Artifact signing should exist
- Artifact attestation should exist
- Provenance generation should exist

---

## PR From Fork Security

Review:

- pull_request usage
- pull_request_target usage
- workflow_run usage

Determine whether:

- Forked PRs can access secrets
- Forked PRs can execute privileged code
- Cache poisoning attacks are possible
- Artifact poisoning attacks are possible

---

# 3. Reliability Review

Review:

- Timeout strategy
- Retry strategy
- Error handling
- Failure handling
- Fail-fast behavior
- Dependency availability assumptions
- Network dependency assumptions
- External service assumptions

Determine:

- Causes of intermittent failures
- Causes of false positives
- Causes of false negatives

Review:

- npm outages
- registry outages
- GitHub outages
- package installation failures
- flaky tests

Recommend mitigations.

---

# 4. Performance Review

Analyze:

- Workflow runtime
- Runner utilization
- Matrix efficiency
- Cache efficiency

Review:

- setup-node usage
- dependency installation
- build stages
- test stages
- artifact stages

Determine whether:

- lint should be separate
- typecheck should be separate
- tests should be separate
- build should be separate

Estimate:

- Current runtime
- Optimized runtime
- Percentage improvement

---

# 5. Deployment Security Review

Assume deployment to production.

Review:

- Deployment jobs
- Production deployments
- Staging deployments
- Environment protections
- Manual approvals
- Required reviewers
- Deployment permissions

Determine whether:

- GitHub Environments are used
- Environment approvals exist
- Rollback strategy exists
- Canary deployment exists
- Blue-green deployment exists
- Progressive delivery exists

Identify deployment risks.

---

# 6. Production Readiness Review

Determine whether workflow blocks unsafe releases.

Review:

- Coverage enforcement
- Test enforcement
- Build enforcement
- Security enforcement

Determine whether workflow should require:

- Coverage thresholds
- Mutation testing
- Bundle size checks
- Dead code detection
- Unused dependency detection
- Lockfile validation
- License validation
- SBOM generation
- Container scanning
- IaC scanning
- Secret scanning
- Changelog validation
- Commit message validation
- Release note validation

---

# 7. Environment Validation Review

Review all dummy variables.

Determine:

- Missing required variables
- Invalid test assumptions
- Unrealistic mock values
- Environment drift risks

Determine whether environment validation actually proves deployment readiness.

Recommend improvements.

---

# 8. Dependency Integrity Review

Review dependency validation stages.

Determine whether:

- npm audit is sufficient
- Lockfile verification exists
- Integrity verification exists
- Reproducible builds exist

Recommend:

- OSV Scanner
- Snyk
- Dependabot
- Renovate
- Package provenance verification

---

# 9. Testing & Coverage Review

Review testing stages.

Determine:

- Whether coverage thresholds are enforced
- Whether thresholds can be bypassed
- Whether reports are useful
- Whether artifacts are trustworthy

Determine whether:

- JUnit reports should be generated
- Test reports should be published
- Coverage gates should block merges

Identify missing quality gates.

---

# 10. Build Verification Review

Review build stages.

Determine whether:

- Build verification is meaningful
- Build artifacts are validated
- Artifact integrity is checked
- Artifact signing is present
- Deployment simulation exists
- Smoke tests exist
- Runtime verification exists

Determine whether production build is actually tested.

---

# 11. Branch Protection Compatibility Review

Assume workflow is a required status check.

Review:

- Job names
- Workflow names
- Matrix naming
- Dynamic names

Determine whether:

- Required checks are stable
- Renaming can break protection
- Workflow changes can bypass protection
- Path filters can bypass protection
- Merge queue compatibility issues exist

---

# 12. Reusable Workflow Security Review

Review:

- workflow_call
- reusable workflows
- secret inheritance
- permission inheritance

Determine:

- Trust boundaries
- Input validation quality
- Secret propagation risks

---

# 13. Self-Hosted Runner Security Review

If self-hosted runners exist:

Review:

- Isolation
- Persistence
- Cleanup
- Secret handling
- Lateral movement risks

Determine whether runners are production safe.

---

# 14. SLSA & Provenance Review

Review:

- Build provenance
- Artifact attestation
- SLSA compliance

Determine:

- Current SLSA level
- Recommended SLSA level
- Missing controls

Recommend:

- Provenance generation
- Artifact signing
- Verification policies

---

# 15. Cost & Resource Efficiency Review

Estimate:

- Runner waste
- Cache waste
- Artifact storage waste
- Matrix explosion risks

Recommend optimizations.

---

# 16. Missing Workflows Review

Recommend additional workflows:

- CI
- CodeQL
- Dependabot
- Renovate
- Security Scan
- Release Validation
- Scheduled Dependency Audit
- Lighthouse Audit
- Branch Protection Verification
- Deployment Verification
- SBOM Generation
- Secret Scanning
- Infrastructure Scanning

For each workflow:

- Explain purpose
- Explain risk if omitted
- Provide recommended trigger strategy

---

# 17. Compliance & Governance Review

Review alignment with:

- SOC2
- ISO 27001
- PCI DSS
- NIST SSDF
- SLSA

Identify compliance gaps.

---

# 18. Final Executive Report

Produce:

## Overall Score

Score from 0–10.

---

## Security Score

Score from 0–10.

---

## Reliability Score

Score from 0–10.

---

## Production Readiness Score

Score from 0–10.

---

## Critical Findings

Must-fix issues before production.

---

## High Priority Findings

Strongly recommended changes.

---

## Medium Priority Findings

Important improvements.

---

## Low Priority Findings

Optional improvements.

---

## Findings Table

| Finding | Severity | Area | Impact | Recommended Fix |
| ------- | -------- | ---- | ------ | --------------- |

---

## Top 10 Risks

Rank by severity and likelihood.

---

## Recommended Remediation Roadmap

### Immediate (0–7 days)

### Short Term (7–30 days)

### Medium Term (30–90 days)

### Long Term (90+ days)

---

## Revised Workflow

Provide a complete improved workflow incorporating all recommended fixes and security hardening measures.
