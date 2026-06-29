# Install Artifacts

## Goal

Apply artifacts to a VM and verify installation success.

## Inputs

- portalUrl: https://ms.portal.azure.com/#home
- labName: ding{MMDD}-e-{seq}
- vmName: target VM
- artifactList: one or more artifacts

## Steps

1. Open lab and enter target VM.
2. Open Artifacts or Apply artifacts flow.
3. Select required artifacts.
4. Configure artifact parameters if needed.
5. Start installation and monitor progress.

## Validation

- Artifact job starts successfully.
- Artifact status becomes Succeeded.
- Expected software/config is present on VM.

## Output

- vmName
- artifactList
- result: PASS or FAIL
- evidence: screenshot/log path
