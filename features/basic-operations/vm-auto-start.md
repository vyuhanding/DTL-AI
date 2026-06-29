# VM Auto Start

## Goal

Enable and verify VM auto start behavior.

## Inputs

- portalUrl: https://ms.portal.azure.com/#home
- labName: ding{MMDD}-e-{seq}
- vmName: target VM

## Steps

1. Open lab and enter the target VM details page.
2. Find auto start setting.
3. Turn auto start on and save.
4. Deallocate or stop the VM.
5. Trigger or wait for startup policy window.

## Validation

- Auto start setting is enabled.
- VM transitions to Running after trigger window.

## Output

- vmName
- autoStartEnabled: true or false
- result: PASS or FAIL
- evidence: screenshot/log path
