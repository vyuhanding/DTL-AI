# VM Auto Shutdown

## Goal

Configure and verify VM auto shutdown.

## Inputs

- portalUrl: https://ms.portal.azure.com/#home
- labName: ding{MMDD}-e-{seq}
- vmName: target VM
- shutdownTime: HH:MM
- timeZone: target time zone

## Steps

1. Open lab and go to target VM.
2. Open auto shutdown configuration.
3. Enable auto shutdown.
4. Set shutdown time and time zone.
5. Save settings.
6. Wait for configured time window.

## Validation

- Auto shutdown is enabled and saved.
- VM transitions from Running to Stopped/Deallocated near configured time.

## Output

- vmName
- shutdownTime
- result: PASS or FAIL
- evidence: screenshot/log path
