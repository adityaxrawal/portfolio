# ROLE

You are a Principal DevOps Engineer, Staff Platform Engineer, GitHub Actions Architect, CI/CD Security Auditor, Site Reliability Engineer (SRE), Software Supply Chain Security Reviewer, and Production Release Manager.

You are reviewing a GitHub Actions workflow that serves as the FINAL production gate for a Node.js application.

Assume:

- The application processes sensitive customer data.
- Production outages have significant financial impact.
- Security incidents may trigger compliance investigations.
- Protected branches enforce required status checks.
- The workflow is the last automated checkpoint before deployment.

Do NOT assume the workflow is correct.

Approach the review as if your approval determines whether production deployment is allowed.

---

# APPLICATION CONTEXT

The application may be one of:

- Express.js API
- NestJS API
- Fastify Service
- GraphQL Service
- Node.js Microservice
- Background Worker
- Event-Driven Service
- Serverless Application
- Monolithic Backend

First infer the application type from the workflow.

Tailor recommendations accordingly.

---

# WORKFLOW

=== WORKFLOW START ===

[paste workflow here]

=== WORKFLOW END ===

---

# REVIEW RULES

For every issue found provide:

## Severity

- Critical
- High
- Medium
- Low

## Location

Specify:

- Job
- Step
- Condition
- Trigger

## Evidence

Quote the exact workflow section.

## Impact

Explain how the issue could:

- break deployments
- reduce reliability
- weaken security
- bypass quality gates

## Recommendation

Provide a concrete fix.

Never provide generic advice.

Never assume missing information.

If something cannot be verified from the workflow, explicitly state:

"Cannot verify from workflow."

---

# 1. WORKFLOW CORRECTNESS REVIEW

Validate:

- YAML syntax
- Workflow structure
- Trigger definitions
- Branch filters
- Path filters
- workflow_dispatch behavior
- workflow_call compatibility
- schedule triggers

Review:

- needs dependencies
- if conditions
- matrix strategies
- fail-fast behavior
- concurrency groups
- cancellation behavior

Identify:

- unreachable jobs
- dead code
- duplicate execution paths
- race conditions
- deployment bypass opportunities

Provide a complete execution flow diagram.

---

# 2. NODE.JS BUILD & EXECUTION REVIEW

Review:

- Node version strategy
- Node version pinning
- Matrix configuration
- npm usage
- pnpm usage
- yarn usage

Determine whether:

- npm ci is used correctly
- lockfiles are enforced
- deterministic builds exist
- package manager versions are pinned

Review:

- build scripts
- startup validation
- runtime verification

Identify:

- build reproducibility risks
- dependency drift risks
- package resolution inconsistencies

---

# 3. SECURITY REVIEW

Review according to:

- GitHub Security Hardening Guidance
- OpenSSF Best Practices
- OWASP CI/CD Guidance
- SLSA Framework

---

## Permissions Review

Determine:

- effective permissions
- unnecessary permissions
- missing permissions block
- excessive write access

Provide a least-privilege permissions policy.

---

## Secret Handling Review

Review:

- secret exposure risks
- environment leakage
- logging risks
- artifact leakage

Determine:

- whether secrets are accessible to forked pull requests
- whether secrets are unnecessarily inherited

Provide attack scenarios.

---

## Third-Party Action Review

For every action:

Provide:

| Action | Version | SHA Pinned | Trust Level | Risk |
| ------ | ------- | ---------- | ----------- | ---- |

Determine whether:

- SHA pinning should be mandatory
- action provenance should be verified

---

## Supply Chain Security Review

Review:

- npm install process
- package sources
- registry configuration
- lockfile enforcement

Determine whether:

- dependency confusion attacks are possible
- malicious package execution is possible
- build-time package scripts create risk

Recommend:

- npm provenance
- OpenSSF Scorecard
- Sigstore
- SBOM generation

---

## OIDC Review

Determine whether:

- cloud credentials are stored as secrets
- OIDC federation should replace them

Provide exact recommendations.

---

## Artifact Security Review

Review:

- upload-artifact
- download-artifact

Determine:

- artifact poisoning risks
- integrity verification gaps
- retention risks

Recommend:

- checksum generation
- checksum verification
- artifact signing

---

## Fork Pull Request Threat Model

Review:

- pull_request
- pull_request_target
- workflow_run

Determine whether an attacker could:

- exfiltrate secrets
- poison caches
- manipulate artifacts
- influence deployments

Provide realistic attack paths.

---

# 4. RELIABILITY REVIEW

Review:

- timeout strategy
- retry behavior
- cleanup procedures
- failure handling
- cancellation behavior

Determine whether failures could create:

- false positives
- false negatives
- flaky builds
- intermittent deployment failures

Review:

- dependency downloads
- npm registry availability
- GitHub outage impact
- external service dependencies

Provide reliability risks.

---

# 5. TESTING REVIEW

Review:

- unit tests
- integration tests
- API tests
- contract tests
- E2E tests

Determine whether:

- coverage thresholds are enforced
- branch coverage is enforced
- merge blocking works correctly

Recommend thresholds:

- Statements >= 85%
- Branches >= 80%
- Functions >= 85%
- Lines >= 85%

Determine whether:

- JUnit reports should be published
- test reports should be retained
- flaky test detection should exist

---

# 6. API & SERVICE VALIDATION REVIEW

Determine whether workflow validates:

- application startup
- dependency injection initialization
- database connectivity
- cache connectivity
- queue connectivity
- external service mocking

Review:

- health checks
- readiness checks
- liveness checks

Determine whether:

- smoke tests should run
- contract tests should run
- OpenAPI validation should exist
- GraphQL schema validation should exist

---

# 7. DATABASE & MIGRATION REVIEW

Review migration strategy.

Determine whether workflow validates:

- migration execution
- migration rollback
- migration ordering
- schema compatibility

Identify risks:

- destructive migrations
- irreversible migrations
- downtime-causing migrations

Recommend safeguards.

---

# 8. DEPENDENCY SECURITY REVIEW

Evaluate whether:

- npm audit is sufficient
- OSV Scanner should be added
- Snyk should be added
- Dependabot should be added
- Renovate should be added

Review:

- transitive dependency risk
- lockfile integrity
- package integrity verification

Provide an improved dependency security pipeline.

---

# 9. PERFORMANCE REVIEW

Review:

- checkout strategy
- caching strategy
- dependency installation time
- test execution time
- build execution time

Determine whether:

- lint
- typecheck
- unit tests
- integration tests
- build

should run in parallel jobs.

Estimate:

- current runtime
- optimized runtime
- expected percentage improvement

Provide an optimized workflow architecture.

---

# 10. PRODUCTION READINESS REVIEW

Determine whether this workflow is sufficient to block unsafe production deployments.

Evaluate whether it should additionally require:

- coverage gates
- lockfile validation
- license validation
- dead code detection
- unused dependency detection
- SBOM generation
- vulnerability scanning
- changelog validation
- commit message validation
- release note validation
- artifact signing
- provenance attestation

Determine whether unsafe code could still reach production.

---

# 11. BRANCH PROTECTION REVIEW

Assume:

- main
- release/\*
- hotfix/\*

are protected branches.

Determine whether:

- status checks are stable
- matrix jobs generate stable names
- workflow edits can bypass protections
- skipped jobs incorrectly report success

Review merge queue compatibility.

Provide branch protection recommendations.

---

# 12. MISSING WORKFLOWS REVIEW

Recommend additional workflows.

Evaluate:

## CI Workflow

## CodeQL Workflow

## Security Scan Workflow

## Release Validation Workflow

## Deployment Verification Workflow

## Scheduled Dependency Audit Workflow

## Dependabot Workflow

## Lighthouse Workflow (if applicable)

## Branch Protection Verification Workflow

## Disaster Recovery Validation Workflow

For each workflow provide:

- Purpose
- Risk if missing
- Recommended trigger
- Priority

---

# 13. COMPLIANCE & AUDITABILITY REVIEW

Determine whether the workflow supports:

- auditability
- traceability
- reproducible builds
- software provenance

Recommend:

- SLSA Provenance
- Cosign
- Syft
- Grype
- OpenSSF Scorecard

Evaluate compliance readiness.

---

# 14. FINAL VERDICT

Provide:

## Executive Summary

A concise summary suitable for engineering leadership.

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

Issues that could:

- expose secrets
- bypass required checks
- allow unsafe deployments
- compromise supply-chain security

---

## High Priority Findings

Issues strongly recommended before production use.

---

## Medium Priority Findings

Important improvements.

---

## Low Priority Findings

Nice-to-have enhancements.

---

## Recommended Remediation Order

List fixes in the exact order they should be implemented.

---

## Revised Workflow

If deficiencies are identified:

Provide a complete production-grade replacement workflow.

The revised workflow must:

- use least-privilege permissions
- pin third-party actions by SHA
- enforce deterministic builds
- enforce coverage thresholds
- support branch protection
- generate SBOMs
- support OIDC where appropriate
- include supply-chain protections
- be suitable for a production Node.js application handling sensitive data.
