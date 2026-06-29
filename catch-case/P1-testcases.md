# DTL P1 Test Cases

> Source: OneNote - Jie @ Microsoft > Azure DevTest Lab > DevTest Labs > P1
> Date: Monday, June 10, 2019

## Table of Contents

| No. | Testcase Name | Cost (time/person) |
|-----|--------------|-------------------|
| 1 | Connect to VM | 5mins |
| 2 | Create lab | 5mins |
| 3 | Delete lab | 20mins |
| 4 | Browse for a lab in labs blade | 5mins |
| 5 | Create VM | 25mins |
| 6 | Delete VM | 10mins |
| 7 | Manually start VM | 10mins |
| 8 | Create VM from custom image | 25mins |
| 9 | Lab VM shutdown | 10mins |
| 10 | Compute VM shutdown | 45mins |
| 11 | Lab VM shutdown with delay | 2hours |
| 12 | Claim any VM | - |
| 13 | Configure Auto-shutdown during Compute VM creation with email notification | 2hours |
| 14 | Save lab shutdown schedule | 5mins |
| 15 | Create Private IP VM | 30mins |
| 16 | Create Public IP VM | 30mins |
| 17 | Create environment with permission by system assigned Identity | - |
| 18 | Search lab VM in global search | - |

---

## Test Case 1: Connect to VM

**Scenarios:**

Open Azure portal → Find a lab

1. Ensure the lab VNet has not been configured to disallow public IP addresses (Configuration | Virtual networks)
2. Find or create a Windows VM
3. Once the VM is successfully created, click the ... context menu
4. Click the Connect button on the context menu
5. Open the VM blade and click the Connect button
6. Open the RDP files with a text editor
7. Open the RDP file with the Remote Desktop App and use it to connect to the VM

**Expected Result:**

1. (no specific validation)
2. (no specific validation)
3. Validate the Connect button is in the list
4. An RDP file should be downloaded to the browser
5. An RDP file should be downloaded to the browser
6. They should contain two lines, and should be identical:
   - `full address:s: <IP or FQDN>: <portNumber>`
   - `prompt for credentials:i:1`
   - P.S: by clicking the Overview blade, in the essentials part, you can find "IP address or FQDN"
7. It should prompt you for login credentials. Once the authentication is approved, you will be prompt for certificate notification. By clicking yes, you will be connected to the machine

**Cost:** 5mins

---

## Test Case 2: Create lab

**Scenarios:**

1. Create 2 labs using the same name in different subscriptions (e.g. CTI and R&D).
2. Wait for creation confirmation
3. Check the 2 labs' resource ID.
4. Validate lab blade title
5. Validate lab blade Essentials
6. Open the lab resource group by clicking the resource group link
7. Validate lab resources
8. Back to DTL we created, validate "My virtual machines" list
9. Open Configuration and policies
10. Validate Internal support
11. Validate Auto-shutdown policy
12. Validate Auto-start policy is off
13. Validate Allowed virtual machine sizes
14. Validate Virtual machines per user
15. Validate Virtual machines per lab
16. Validate Repositories

**Expected Result:**

1. (no specific validation)
2. The lab blade should open automatically when deployment is done.
3. The 2 resource IDs should be different and the 2 labs should work fine separately.
4. The blade title should be the name of the lab.
5. The essentials area should indicate a resource group, Status should be Ready, Location and subscription should be the same values specified during creation.
6. (no specific validation)
7. Confirm 1 lab, 1 or more key vaults, 1 storage accounts, 1 virtual network.
8. Should be empty with a message "Nothing to display".
9. (no specific validation)
10. Edit the support message and hit save.
11. Values should match defaults (or overrides).
12. Policy is Off.
13. Policy is Off.
14. Virtual machines and Premium OS disks are set to No, default limit of 1.
15. Virtual machines and Premium OS disks are set to No, default limit of 1.
16. Public Repo entry appears. Click to open. Values should be read-only. Git clone URI is "https://github.com/Azure/azure-devtestlab.git". Folder path is "/Artifacts". Branch is "master". Personal access token has a message indicate the password is saved in a KeyVault.

**Cost:** 5mins

---

## Test Case 3: Delete lab

**Scenarios:**

Open Azure portal → Find a lab

1. Find the desired lab in the list
2. Click the lab name in the list
3. Click the "Delete" button on the toolbar.
4. Type the lab name
5. Click the "Delete" button (lower right)
6. Click Overview to review lab status
7. Click the bell icon to track the operation
8. Leave the window open to wait for the operation to complete.

Find a lab:

1. Verify the lab does not appear in the list
2. If the lab was pinned to the dashboard, verify it.

**Expected Result:**

1. (no specific validation)
2. The lab blade should open.
3. A blade should open asking if you are sure you want to delete lab.
4. The name box should validate only when the exact name has been typed. Validation is case sensitive. The "Delete" button should enable.
5. The confirmation blade should close and a notification should appear.
6. A blue bar should appear up top that says "Deleting"
7. The status should show as In Progress.
8. The entry should change color to green and indicate it completed successfully.
9. Filtering on the name should yield an empty list and a message that there was no lab to display.
10. The pin should now indicate the resource is deleted.

**Cost:** 20mins

---

## Test Case 4: Browse for a lab in labs blade

**Scenarios:**

Open Azure portal

1. Click the "DevTest Labs" menu item in the left pane. If it does not exist, click "More services" and find it in the list.
2. Ensure the subscription holding the lab to look for is selected.
3. Look for the lab in the list.
4. Try a partial name search until only one page of labs are returned.
5. Try a full name search.
6. Click the ... menu on the list item.

**Expected Result:**

1. The DevTest Labs blade should open showing all labs in the selected subscriptions.
2. (no specific validation)
3. The lab should appear in the list, but may require loading additional items.
4. The lab should appear in the list.
5. Only the desired lab should show, unless another lab has that same name as a substring.
6. The option should appear: "Pin to dashboard." "Edit tags".

**Cost:** 5mins

---

## Test Case 5: Create VM

**Scenarios:**

Open Azure portal → Open a lab → Set a user secret ("My secret blade") → Start VM creation process (DTL > My virtual machines)

1. Set valid parameters for VM name and user name
2. Select a password from the secret store
3. Take note of the base, VM name, user name, and password used for later validation
4. Click Automation options
5. Click the Create button
6. Check the new VM provisioning state is from 'Creating' to 'Preparing'.
   - Linux: Creating --> Preparing --> Running
   - Windows: Creating --> Upgrading the virtual machine agent --> Preparing --> Running
7. Validate that preparing the VM does not delay VM creation.
8. Click the Bell icon in the upper right
9. Click the Notification message
10. Watch the lab blade for the new VM to appear
11. Wait for VM creation completion
12. Validate the new entry
13. Open the VM blade by clicking on the VM name in the list
14. Click on Connect button on the VM blade
15. Create a VM. after created, check that VM is running. from the respective lab VM blade, click on the Resource Group.
16. From the resource group blade, click on the resource of type VM, whose name matches that of the lab VM.
17. From the compute VM blade, on the left navigation panel, select Extensions.
18. In the extensions blade, check if there is an extension of type Custom Script.

**Expected Result:**

1. (no specific validation)
2. (no specific validation)
3. (no specific validation)
4. View Azure Resource Manager template will be opened
5. All blades after the lab blade will close, and a notification will appear show indicating that a virtual machine is being created.
6. (no specific validation)
7. (no specific validation)
8. An item should appear in the list which represents the VM being created. The status should be accurate.
9. VM status blade should be open, the status is creating.
10. Within about 10 seconds, an entry should appear in the lab blade's My virtual machines list for the newly created VM
11. The VM status should change to Running automatically, without revisiting the lab blade or refreshing the list.
12. The VM name and base are the ones used in creation. Auto-start should be No. Auto-shutdown should be Yes, assuming the lab has auto-shutdown turned on.
13. A blade will open with a title of the name of the VM. Size, operating system, and base should match what was selected during creation definition. Auto-start and auto-shutdown values should match what is indicated in the list.
14. Validate that you can login to the VM using the credentials used during creation
15. The Extension page should have the CSE.

**Cost:** 25mins

---

## Test Case 6: Delete VM

**Scenarios:**

Open Azure portal → Open a lab

1. Find or create a Windows VM in Lab
2. Once the VM is successfully created, click on the ... context menu
3. Click Delete Button
4. Click Cancel
5. Click delete button in ... Menu
6. Click Yes
7. Create a new VM, wait it's provisioning state to Preparing, and delete the VM.
8. Click the bell icon to track the operation
9. Leave the window open to wait for the operations to complete.
10. Validate "My virtual machines" blade and "All virtual machines" blade has the correct set of virtual machines
11. Validate related RG

**Expected Result:**

1. (no specific validation)
2. Validate that Pin to dashboard, connect, stop, delete and artifacts appear
3. A dialog should open asking "Are you sure want to delete it?"
4. The dialog should closed and My Virtual machines blade should remain with all previous values.
5. (no specific validation)
6. Validate Notifications show 'Deleting Virtual machine <Virtual machine name>'
7. Delete VM with Preparing state successfully.
8. The status should show as Deleting.
9. The entry should change color to green and indicate it completed successfully.
10. The deleted VM should disappear from the list.
11. No orphaned resources are left

**Cost:** 10mins

---

## Test Case 7: Manually start VM

**Scenarios:**

Open Azure portal → Open a lab

1. Find or create a Windows VM
2. Make sure the VM is stopped. If not, manually stop the VM
3. Click the ... context menu
4. Click the start button
5. Check the state change of the VM
6. Wait for the VM to start
7. Click the bell icon (notification icon) to track the operation
8. Leave it open to wait for the operation to complete.
9. Once the VM successfully starts, click the ... context menu

**Expected Result:**

1. (no specific validation)
2. (no specific validation)
3. Validate Pin to dashboard, Start, and Delete buttons are enabled. Connect, Stop, and Apply artifacts buttons are not in the list. [Currently, there should be 3 options, start, delete and Unclaim]
4. The top right corner of the My virtual machine blade should show "Starting Virtual machine"
5. The status change should look like: updating --> Starting --> Running
6. The status of the VM will be updated as the operation proceeds.
7. The status should show as Running.
8. The entry should change color to green and indicate that it completed successfully. The VM status should change to Running automatically without revisiting the lab blade or refreshing the list.
9. Validate that the following operations are enabled on the context menu [Connect], [Restart], [Stop], [Artifacts], [Unclaim], [Delete].

**Cost:** 10mins

---

## Test Case 8: Create VM from custom image

**Scenarios:**

Open Azure portal → Open a lab

1. Find or create a custom image (Open a DTL > find a VM we created > Open > "Create custom image") in lab
2. Click the Overview menu and click the + Add button on the toolbar
3. Type "windows" or "Linux" in search box to find that you want a base
4. Select a base (custom image)
5. Set valid parameters for VM name
6. Click Create button
7. Click the Bell icon to track the operation
8. Click the Notification message
9. Watch the lab blade for the new VM to appear
10. Wait for VM creation completion
11. Validate the new VM
12. Open the VM blade by clicking the VM name in the list
13. Click on Connect button on the VM blade

**Expected Result:**

1. (no specific validation)
2. (no specific validation)
3. Should appear expected items in the list.
4. The blade named Virtual machine will open.
5. The Create button should enable.
6. The creation blade will close and a notification will prop put "Creating virtual machine xxx".
7. An entry should indicate that the status is in progress.
8. VM status blade should be open, the status is creating.
9. Within a short time, an entry should appear in the lab blade's My virtual machines list for the newly created VM
10. The VM status should change to Running automatically, without revisiting the lab blade or refreshing the list.
11. The VM name and base are the ones used in creation. Auto-start should be No. Auto-shutdown should be Yes.
12. A blade will open with a title of the name of the VM. Size, operating system, and base should match what was selected during creation definition. Auto-start and auto-shutdown values should match what is indicated in the list.
13. Validate that you can login to the VM using the credentials created during the VHD creation.

**Comments:** Both of Upload VHD and save from existing VM need to be covered.

**Cost:** 25mins

---

## Test Case 9: Lab VM shutdown

**Scenarios:**

Open Azure portal → Open a lab

1. Ensure the lab has a running VM and is opted-in to the lab shutdown policy
2. Navigate to Configuration and policies -> Auto-shutdown
3. Enable Auto-shutdown without notification set, set a time 5 minutes from now, disable sent notification and save
4. Return to the list of VMs

**Expected Result:**

Within approximately 1 minute of the scheduled time the running VM should start shutting down. This may require a refresh of the list of VMs to see the status.

**Cost:** 10mins

---

## Test Case 10: Compute VM shutdown

**Scenarios:**

Open Azure portal

1. Go to virtual machines service
2. Click add to create a VM which is not part of a lab
3. If stopped, start the VM
4. From the menu, select Auto-shutdown
5. Enable Auto-shutdown, set a time 5 minutes from now, disable sent notification and save
6. Return to the Overview blade

**Expected Result:**

Within 1 minute of the scheduled time the running VM should start shutting down.

**Comments:** Create new virtual machine, test the auto shutdown feature. (not create from DTL)

**Cost:** 45mins

---

## Test Case 11: Lab VM shutdown with delay

**Scenarios:**

Open Azure portal → Open a lab

1. Ensure the lab has a running VM and is opted-in to the lab shutdown policy
2. In the lab, navigate to Configuration and policies -> Auto-shutdown
3. Enable Auto-shutdown, set a time that is a few minutes more than 30 minutes from now. Later, refer to this as TIME1.
4. Set the 'Send notification ...' field to enabled
5. Specify a Webhook URL (to know how to configure a Webhook, see this article: https://blogs.msdn.microsoft.com/devtestlab/2016/08/30/set-up-devtest-labs-to-send-auto-shutdown-notification/)
6. Wait until 30 minutes before TIME1.
7. In the notification, select the link to postpone 1 hour
8. Return to the VM list
9. Wait for the configured shutdown time TIME1, and refresh the VM list several times over a few minutes to observe the VM state
10. Wait until 30 minutes before TIME2
11. Wait until TIME2

**Expected Result:**

1-5. (setup steps)
6. A notification should be received.
7. A webpage should open which indicates the delay was successful, and indicates a postponed shutdown time. Refer to this as TIME2.
8. (no specific validation)
9. The VM should not be stopping
10. Another notification should be received
11. The VM should begin shutting down

**Cost:** 2hours

---

## Test Case 12: Claim any VM (TEST CASE 1014045)

**Scenarios:**

1. Open Azure portal
2. Open a lab
3. Create a claimable VM (No "OK" button now)
4. Repeat steps 3.1 - 3.8 two more times.
5. Go to DTL > Overview, Click the "Claim any" button.
6. Wait for claim completion.
7. Repeat steps 5 - 6 two more times.
8. Double click on one of the claimed VMs to open its Overview blade.
9. Click the "Stop" button.

**Expected Result:**

1-3. (setup steps)
4. You should have 3, stopped, claimable VMs.
5. A notification should inform you that a random machine is being claimed.
6. The notification should change to say the VM was successfully claimed. The VM should be removed from the Claimable virtual machines grid and added to the My virtual machines grid.
7. Verify that the order in which the VMs were claimed was not the same as the order that they were created in (it is statistically unlikely but not impossible).
8. Verify that the VM is in a Running state. Since you are now the VM owner, the command buttons should be in the same exact state for any other Running machine you are the owner of. The Connect, Stop, Delete, and Apply artifacts command buttons should be visible and enabled. The Start command button should be visible and disabled. The Claim machine button should either be invisible or disabled.
9. After some time the machine should stop successfully.

---

## Test Case 13: Configure Auto-shutdown during Compute VM creation with email notification

**Scenarios:**

Open Azure portal

1. Go to virtual machines service and Add a new VirtualMachine
2. Click on Add
3. Select a base, e.g. Windows Server 2016 Datacenter
4. Click on Create
5. Provide parameters like VM Name, disk type, username, password, and a new resource group. Then click OK
6. Select a size, Click Select
7. Ensure that you see Auto-shutdown section in the settings
8. Opt-in to auto shutdown
9. Make sure you can select an auto shutdown time now. Select a time in the near future that is at least 30 minutes out (ex. 40 minutes from now)
10. Make sure you can select a timezone as per convenience. Select your local timezone
11. Make sure you see notification option. Opt-in to notification
12. Make sure you can provide an email address now. Provide an email address.
13. Click OK
14. On the summary page, make sure the auto-shutdown option is shown as ON
15. Click on Purchase on the Summary Page
16. Make sure the deployment succeeds
17. Once the VM is created, navigate to the VM blade, click on auto-shutdown and validate that the shutdown settings are shown correctly

**Cost:** 2hours

---

## Test Case 14: Save lab shutdown schedule

**Scenarios:**

Open Azure portal → Open a lab

1. Click on Configuration and policies
2. Click on Auto-shutdown from the menu
3. Enable auto-shutdown
4. Enable notification
5. Provide a valid email
6. Save

**Expected Result:**

Save should work fine

**Cost:** 5mins

---

## Test Case 15: Create Private IP VM

**Scenarios:**

Open Azure portal → Open a lab → Set a user secret → Start VM creation process

1. Set valid parameters for VM name and user name
2. Select a password from the secret store
3. Take note of the base, VM name, user name, and password used for later validation
4. Click Automation options
5. Click Advanced Settings
6. Configures the IP address for this virtual machine as "Private"
7. Click the Create button
8. Click the Bell icon in the upper right
9. Click the Notification message
10. Watch the lab blade for the new VM to appear
11. Wait for VM creation completion
12. Validate the new entry
13. Open the VM blade by clicking on the VM name in the list
14. Click on Connect button on the VM blade
15. Create one or more new private IP VM(s)

**Expected Result:**

1-3. (setup steps)
4. View Azure Resource Manager template will be opened
5-6. (setup steps)
7. All blades after the lab blade will close, and a notification will appear show indicating that a virtual machine is being created.
8. An item should appear in the list which represents the VM being created. The status should be accurate.
9. VM status blade should be open, the status is creating.
10. Within about 10 seconds, an entry should appear in the lab blade's My virtual machines list for the newly created VM
11. The VM status should change to Running automatically, without revisiting the lab blade or refreshing the list.
12. The VM name and base are the ones used in creation. Auto-start should be No. Auto-shutdown should be Yes, assuming the lab has auto-shutdown turned on.
13. A blade will open with a title of the name of the VM. Size, operating system, and base should match what was selected during creation definition. NAT protocol is "Private". Auto-start and auto-shutdown values should match what is indicated in the list.
14. Validate that you cannot login
15. Validate each of VMs is using a separate backing RG

**Cost:** 30mins

---

## Test Case 16: Create Public IP VM

**Scenarios:**

Open Azure portal → Open a lab → Set a user secret → Start VM creation process

1. Set valid parameters for VM name and user name
2. Select a password from the secret store
3. Take note of the base, VM name, user name, and password used for later validation
4. Click Automation options
5. Click Advanced Settings
6. Configures the IP address for this virtual machine as "Public"
7. Click the Create button
8. Click the Bell icon in the upper right
9. Click the Notification message
10. Watch the lab blade for the new VM to appear
11. Wait for VM creation completion
12. Validate the new entry
13. Open the VM blade by clicking on the VM name in the list
14. Click on Connect button on the VM blade
15. Create one or more new public IP VM(s)

**Expected Result:**

1-3. (setup steps)
4. View Azure Resource Manager template will be opened
5-6. (setup steps)
7. All blades after the lab blade will close, and a notification will appear show indicating that a virtual machine is being created.
8. An item should appear in the list which represents the VM being created. The status should be accurate.
9. VM status blade should be open, the status is creating.
10. Within about 10 seconds, an entry should appear in the lab blade's My virtual machines list for the newly created VM
11. The VM status should change to Running automatically, without revisiting the lab blade or refreshing the list.
12. The VM name and base are the ones used in creation. Auto-start should be No. Auto-shutdown should be Yes, assuming the lab has auto-shutdown turned on.
13. A blade will open with a title of the name of the VM. Size, operating system, and base should match what was selected during creation definition. Auto-start and auto-shutdown values should match what is indicated in the list.
14. Validate that you can login to the VM using the credentials used during creation (have login issue now)
15. Validate each of VMs is using a separate backing RG; Public IP is created in the backing RG (Click on the public VM, under resources tab, there is a record with type - public IP address, for private VM, no this type of record).

**Cost:** 30mins

---

## Test Case 17: Create environment with permission by system assigned Identity

**Scenarios:**

Open portal → Open a lab

1. Navigate to Configuration and policies | Identity service, ensure System Assigned Identity is on, and check if there is an object ID on the blade.
2. Create a Service Fabric Lab Cluster environment with parameters in the comments txt file [Create VM with type - Service Fabric Lab Cluster]
3. After environment created, checked the environment RG activity logs.
4. Add a user assigned identity to the lab.
5. Then create a Service Fabric Lab Cluster environment again.

**Expected Result:**

1. System Assigned Identity is on, and there is an object ID on the blade.
2. (no specific validation)
3. In activity logs, under "Create or Update Virtual Machine Scale Set" operation, most events are initiated by your "lab's system assigned identity", the name is same as your lab name.
4. (no specific validation)
5. This time, In activity logs, under "Create or Update Virtual Machine Scale Set" operation, most events are initiated by your "user assigned identity".

---

## Test Case 18: Search lab VM in global search

**Scenarios:**

Open portal

1. Search for a lab VM in the global search

**Expected Result:**

1. The lab VM is listed in the global search. This lab VM entry is separate from compute VM entry in the search result.

---

## Notes

- Logon issue currently: MAPC: connection issue for both Linux and Windows VMs (eastus2euap)
