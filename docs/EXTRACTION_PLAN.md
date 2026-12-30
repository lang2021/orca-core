# Complete vertical-slice implementation scope
Official English version · V0.2.0

## 1. Approved scope

The approved scope recorded in this document replaces V0.1.0's lightweight/deferred roadmap. Preserve complete Bot behavior on original infrastructure; retain Electron components where required, and use existing Agent logins only with isolated fresh test profiles/sessions. No redesign, new features, source-donor edits, remote publication, benchmarks or optimization.

## 2. Extraction method

Bottom-up: trace Bot/orchestration/native-session domains and their transitive imports; keep original lockfiles, workspace packages, process entries, native assets, resources, stores, permissions and adapters. Local top-down reduction: select the original independent orcad boot surface instead of the original desktop application shell; retain imported renderer/preload/mobile pieces required by runtime/build/typechecking. Keep conservative host registration rather than deleting capabilities to shrink the result.

## 3. Acceptance and stop

Required: provenance/closure gate, original build, Node/CLI typechecks, relevant original behavior tests, actual standalone terminal/RPC, real Bot/native tools/context and restart, real delegation/report/wake and Group results, relocated runtime execution. Document skipped tests and unsupported external prerequisites. Stop at this baseline. Further dependency reduction, UI redesign, performance work and feature work require a later task.

Public-release follow-up: V0.2.1 authorizes the public GitHub repository and MIT licensing of project-authored files. This does not expand the runtime extraction scope.
