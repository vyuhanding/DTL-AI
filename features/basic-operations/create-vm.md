# Create VM

## Goal

Create one VM in an existing DevTest Lab.

## Inputs

- portalUrl: https://ms.portal.azure.com/#home
- labName: ding{MMDD}-e-{seq}
- vmType: Windows or Linux
- vmName: optional (not provided means use portal default)
- userName: optional (not provided means use portal default)
- passwordSecretName: default `ding` (if exists then use it; if missing then auto-create)

## Steps

1. Open portal and navigate to target lab.
2. Go to My virtual machines.
3. Click Add and select one base image.
4. Set VM name, user name, and password/secret.
5. Click Create and wait for provisioning.

## Validation

- VM appears in My virtual machines.
- VM status reaches Running.

## Output

- labName
- vmName
- vmType
- result: PASS or FAIL
- evidence: screenshot/log path
