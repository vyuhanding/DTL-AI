# Connect VM

## Goal

Connect to a VM and confirm successful login.

## Inputs

- portalUrl: https://ms.portal.azure.com/#home
- labName: ding{MMDD}-e-{seq}
- vmName: target VM
- userName: VM user
- password: VM password

## Steps

1. Open lab and locate target VM.
2. Click Connect to download RDP file (Windows) or SSH details (Linux).
3. Launch connection client.
4. Provide credentials.
5. Complete first-time security prompts if shown.

## Validation

- Connection file/details are available.
- Session is established successfully.
- Desktop/shell is accessible.

## Output

- vmName
- connectType: RDP or SSH
- result: PASS or FAIL
- evidence: screenshot/log path
