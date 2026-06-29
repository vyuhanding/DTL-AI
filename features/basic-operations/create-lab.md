# Create Lab

## Goal

Create one DevTest Lab in Azure portal.

## Inputs

- portalUrl: https://ms.portal.azure.com/#home
- subscription: DevTest Labs - Testing - CTI
- location: East US 2 EUAP
- labName: ding{MMDD}-e-{seq}

## Steps

1. Open portal and confirm signed-in account.
2. Start DevTest Lab creation.
3. Fill subscription, location, and labName.
4. Submit creation and wait until deployment is accepted.

## Validation

- Lab is created successfully.
- Lab can be opened from resource page.

## Output

- labName
- result: PASS or FAIL
- evidence: screenshot/log path
