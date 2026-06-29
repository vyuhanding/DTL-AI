# Daily Testcases - Monday

## Selection Plan
- P1: all
- P2: 1-24

## P1 Selected Test Cases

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

## P2 Selected Test Cases

## Test Case 1: Pin a lab and open from pin

**Scenarios:**

Open Azure portal

1. Find a lab and pin it to the dashboard using the pushpin icon in the lab blade.
2. Close the DevTest Lab blades by clicking "x" and return to Dashboard page.
3. Look for the lab tile.
4. Click the lab tile.

**Expected Result:**

1. A notification should appear in the upper right that the item was pinned.
2. (no specific validation)
3. A 2x2 title should exist with the name of the lab pinned in step 2.
4. The lab blade should open

**Comments:** Create lab1 first

**Cost:** 2mins

---


## Test Case 2: VM creation blade inputs and behavior

**Scenarios:**

Open Azure portal → Open a lab → Set a user secret

1. Click the overview menu and click the +Add button on the toolbar
2. Select a base from the list (e.g. Ubuntu Server 16.04 LTS, Windows Server 2016 Datacenter)
3. Confirm required input as indicated by a red asterisk (*)
4. Confirm that the "Advanced settings" blade has all its required fields set
5. Note: for subsequent steps that test input, the value "<empty>" means to remove all text from the textbox.
6. Test the virtual machine name input box with invalid input. Use values:
   - `1`
   - `a b`
   - `a$`
   - `a-`
   - `a234567890123456` (test with this if VM with Windows)
   - `asdfasdfasdfasdfafasdfasdfasfdasfdsadfasdfasdfasdfasasdfaaasdfa` (test with this if VM with Linux)
   - `<empty>`
7. Test the virtual machine name input box with valid input. Use values:
   - `aaa`
   - `a-b`
   - `1a1`
   - `a23456789012345` (test with this if VM with Windows)
   - `asdfasdfasdfasdfafasdfasdfasfdasfdsadfasdfasdfasdfasasdfaaasdf` (test with this if VM with Linux)
8. Test the user name input box with invalid input. Use values:
   - `a`
   - `user`
   - `admin`
   - `david`
   - `abcdefghijklmnopqrstu` (Windows)
   - `abcdefghijklmnopqrstuasdfasdfasdfasdfasdfasdfasdfasdfasddfasdfasd` (Linux)
   - `<empty>`
9. Test the user name input box with valid input. Use values:
   - `ab`
   - `local`
   - `abcdefghijklmnopqrst` (Windows)
   - `abcdefghijklmnopqrstuasdfasdfasdfasdfasdfasdfasdfasdfasddfasdfas` (Linux)
10. Select the box "Use a saved secret"
11. Drop down the secret drop down box
12. Select a secret from the drop down box
13. Uncheck the box "Use secrets from my secret store" [Unmark "Use a saved secret"]
14. Test the password input box with invalid input. Use values:
    - `a`, `1`, `A`, `password`, `A2345678`, `b2345678`, `.2345678`, `<empty>`
15. Test the password input box with valid input. Use values:
    - `Ab345678`, `A.345678`, `a.345678`, `Ab######`
16. Give all the parameters valid values and make a note of which values you used for subsequent validation steps.
17. Click the close button (X) in the upper right corner of each open blade
18. Click Cancel
19. Click the close button (X) in the upper right corner of an open blade
20. Click OK.

**Expected Result:**

1. A blade will open to the left titled "Choose a base"
2. A blade will open to the right titled "Virtual machine"
3. It should require: Virtual machine name, User name, Password
4. Virtual network and subnet has to be set.
5. (no specific validation)
6. An adjacent box should appear indicating the input is invalid (red background, white exclamation point) with tooltip text. The Create button should disable.
7. An adjacent box should appear indicating the input is valid (green check mark).
8. An adjacent box should appear indicating the input is invalid. The Create button should disable.
9. An adjacent box should appear indicating the input is valid (green check mark).
10. Confirm the password text box changes to a drop down with a label "Pick a secret".
11. Confirm that user secrets appear by name in the list.
12. Confirm the secret selected now appears as the value.
13. Confirm the drop down box changes to an empty text box.
14. An adjacent box should appear indicating the input is invalid. The Create button should disable.
15. An adjacent box should appear indicating the input is valid (green check mark).
16. The Create button should enable.
17. A modal dialog should appear warning that unsaved edits will be discarded.
18. The Virtual machine blade should remain with all previous values intact.
19. (no specific validation)
20. The blade should close.

**Name validation rules:**
- VM name: 1-15 characters, no spaces or special characters. Must contain letters, numbers, or hyphens. Must begin and end with a letter or number, cannot be all numbers.
- User name: Cannot contain `\ / " [ ] : | < > + = ; , ? * @`. Cannot start with `$` or `-`. Must be ASCII characters. Length: Windows 1-20, Linux 1-64. Reserved names: user, admin, administrator, david, a
- Password: Must contain at least 3 of: lowercase, uppercase, number, special character. Length: Windows 8-123, Linux 6-72.

**Cost:** 5mins

---


## Test Case 3: Apply artifacts to Windows VM

**Scenarios:**

Open Azure portal → Open a lab

1. Ensure the lab Vnet has not been configured to disallow public IP addresses
2. Set a user secret
3. Find or create a Windows VM
4. Once the VM is successfully created, click the VM name
5. From sub-menu, click Artifacts, then Apply Artifacts
6. Make sure you can search the artifacts search box
7. Type "Reset VM Password" in search box
8. Select Test Parameter types
9. Type a password in the Password field
10. Select "Use a saved by secret"
11. Close the blade (without clicking Add)
12. Select and click one or more products to add (e.g. Chrome, FF)
13. Click (x) artifact(s) selected link in Apply artifacts blade
14. Click the ... menu in right side of the artifact
15. Click the Remove button
16. Click and drag the left side of an artifact to reorder it
17. Click the OK button under selected artifacts blade
18. Click the Apply button in Apply Artifacts blade
19. Click the bell icon to track the operation
20. Leave it open to wait for the operation to complete.
21. Connect to the VM
22. Open Control Panel\Programs\Programs and Features
23. Navigate to Artifacts and check if there is no 'No-op' artifact blade.

**Expected Result:**

1-3. (setup steps)
4. A blade will open with the title of the VM name
5. A blade will open titled "Apply artifacts", with many artifacts listed
6. (no specific validation)
7. "Test Parameter Types" in artifact list
8. Validate the options of Test Parameter Types
9. (no specific validation)
10. Only can select password from My Secrets
11. Blade should close and no update to Apply artifacts blade should be seen
12. Validate "artifacts selection updated" message, number should match selected
13. A blade titled "Selected artifacts" will open showing selected artifacts
14. Remove option should appear. Remove button is enabled.
15. The artifact should be removed from the list
16. Order of the artifact should change accordingly
17. Selected artifacts blade should close. Number should match.
18. Validate the Apply artifacts blade closed. Should show "Applying artifact(s) to <VM name>"
19. The status should show as In Progress.
20. The entry should change color to green and indicate completed successfully.
21. (no specific validation)
22. Validate the artifact(s) are installed on the VM
23. The blade just show the artifacts' name or "Nothing to display".

**Cost:** 10mins

---


## Test Case 4: Manually shutdown VM

**Scenarios:**

Open Azure portal → Open a lab

1. Find or create a Windows VM
2. Once the VM is successfully created, click the ... context menu
3. Click the Stop button on the context menu
4. Click the bell icon to track the operation
5. Leave it open to wait for the operation to complete.
6. Once the VM is successfully stopped, click the VM, navigate to Manage artifacts and check if there is a new message

**Expected Result:**

1. (no specific validation)
2. (no specific validation)
3. Validate that the following operations are enabled on the context menu [Pin to dashboard], [Connect], [Stop], [Delete], [Artifacts].
4. Should show "Stopping Virtual machine"
5. The status should show as Running.
6. The entry should change color to green and indicate it completed successfully. The VM status should change to "Stopped (deallocated)" automatically. The manage artifacts' message should show: "Apply artifacts feature is currently unavailable. This can occur when the virtual machine is stopped or the agent is unresponsive."

**Cost:** 3mins

---


## Test Case 5: Create Formula from scratch

**Scenarios:**

Open Azure portal → Open a lab

1. Find and open the desired lab in the list
2. [Configuration and policies] > Click Formulas (reusable bases) menu
3. Click + add button
4. Choose a base, e.g. Visual Studio Enterprise 2017
5. Review required fields
6. Enter an invalid name (e.g. "a b", "+")
7. Enter a valid name
8. Select a password from the secret store
9. Specify various properties, but leave some as blank or default. Record your choices.
10. Open the Advanced settings menu
11. Validate Claim options, select Yes
12. Click the Submit button
13. Click the bell icon to track the operation
14. Wait for the operation to show as complete
15. Start VM creation and select the formula

**Expected Result:**

1-3. (setup steps)
4. Create formula blade opens
5. Formula name is required with red asterisk
6. Field indicates the input is invalid
7. Name validation should succeed (green check mark), create button is enabled
8. Verify that you do not have to set a password. For Linux VM, you can set SSH key instead.
9. (no specific validation)
10. Expiration date is disabled with a tooltip explaining it is not supported
11. (no specific validation)
12. The blade will close, notification will appear
13. Status should show as In Progress
14. Created formula will appear in the list
15. Validate created a claimable VM, and the selects match choices made during formula creation

**Comments:** Will create Formula1, Will create VM1 (Windows)

**Cost:** 5mins

---


## Test Case 6: Create Formula from an existing VM

**Scenarios:**

Open Azure portal → Open a lab

1. Find or create a Windows or Linux VM in Lab
2. Note if the VM has an expiration date for later validation
3. Once the VM is successfully ready, click the VM name in My virtual machines
4. Click Create formula (reusable base)
5. Enter an invalid name (such as "a b", "+")
6. Enter a valid name
7. Add a description
8. Click OK button
9. Click the bell icon to track the operation
10. Leave it open to wait for the operation to complete
11. Click Formulas (reusable bases) menu in lab blade
12. Create a new VM from the formula

**Expected Result:**

1-3. (setup steps)
4. (no specific validation)
5. Name field should indicate a failure with a message why.
6. Name validation should succeed (green check mark). Only the Name value is required for the OK button to enable.
7. (no specific validation)
8. Notifications will show "Creating Formula <Formula name>" and blade closes.
9. Status should show as In Progress
10. (no specific validation)
11. A base that you created is present with the same Name and Description. Status is Ready.
12. Validate the fields match those from the source VM, except expiration date

**Comments:** Will create Formula2, Will create VM2

**Cost:** 5mins

---


## Test Case 7: Create VM from formula

**Scenarios:**

Open Azure portal → Open a lab → Open a formula → Set a user secret

1. Ensure the lab has a formula from which to create a VM.
2. Choose one formula that you created and note the values set in the VM
3. Set valid parameters for VM name and any other fields that require it
4. Compare the VM properties to that of the source formula
5. Click the create button

**Expected Result:**

1. (no specific validation)
2. (no specific validation)
3. VM name, User name, Authentication type, Password, Disk and size, Artifacts and Image Base can be changed.
4. They should be the same, except when not specified and should otherwise take lab defaults
5. VM creation should complete successfully

**Cost:** 5mins

---


## Test Case 8: Update Formula

**Scenarios:**

Open Azure portal → Open a lab → Open a formula

1. Change the formula's base
2. Verify formula
3. Update password
4. Start VM creation process
5. Verify the configure setting in the Virtual Machine blade
6. Verify that you can update all of the same fields a second time.

**Expected Result:**

1. (no specific validation)
2. Formula name is unchangeable, User name, Authentication type, Password, Disk and size, Artifacts and Image Base can be changed.
3. (no specific validation)
4. (no specific validation)
5. The password should be the secret you have set before.

**Comments:** Will create VM3

**Cost:** 10mins

---


## Test Case 9: Create VMs with machine size policy

**Scenarios:**

Open Azure portal → Open a lab

1. Click Configuration and policies
2. Click Allowed virtual machine sizes
3. Enable the button
4. Select a machine type e.g. Standard_DS1_v2 and save
5. Start VM creation process
6. Click Virtual machine size
7. Close the "choose a size" blade
8. Click another disk type and click the "virtual machine size"

**Expected Result:**

1. (no specific validation)
2. The enabled button state should be off and the machine type can't be selected.
3. The machine type list can be selected and save button is enabled
4. A blue bar says "Validating and saving" then "Saved"
5. (no specific validation)
6. A blade named "choose a size" appears with only one selection e.g. Standard_DS1_v2.
7. (no specific validation)
8. It should also have only one selection Standard_DS1_v2.

**Comments:** Will create VM4

**Cost:** 10mins

---


## Test Case 10: Create VMs with limited user policy

**Scenarios:**

Open Azure portal → Open a lab

1. Make sure there is no VM in the lab
2. Click Configuration and policies
3. Click Virtual machines per user
4. Make sure all policies are turned off
5. Enable the "Limit the number of virtual machines?" button
6. Set limit number of VM per user to 1000000
7. Set limit number of VMs per user to 10 and Set limit number of disks per user to 1000000
8. Set limit number of VMs per user to 999999 and Set limit number of disks per user to 999999, then click save
9. Set limit number of VMs per user to 0 and Set limit number of disks per user to 0.
10. Hover over the info icon of "Limit the number of virtual machines using premium OS disks?"
11. Enable all the buttons
12. Set limit number of per user to 2 and limit number of SSD machine to 1
13. Click save
14. Start VM creation process
15. Set machine disk type to premium SSD and give proper value to other selection
16. Click the create button
17. Wait for VM creation completion
18. Click VM name -> Disk
19. Start VM creation process
20. Set machine disk type to premium SSD
21. Set machine disk type to standard SSD/HDD and give proper value
22. Click the create button
23. Wait for VM creation completion
24. Click VM name -> Disk
25. Start VM creation process
26. Set machine disk type to standard SSD/HDD

**Expected Result:**

1. Should show nothing to display
2-4. (setup steps)
5. The limit can be edited.
6. Save button is disabled - "This value must be an integer between 0 and 999999"
7. Save button is disabled - same message
8. Blue bar says "validating and saving" then "saved"
9. Prompt "Lab users won't be allowed to choose Premium OS disk when creating a virtual machine"
10. The prompt will show up
11-13. (setup steps)
14-16. Create button should be enabled
17. VM status should change to Running
18. The VM with premium OS disks
19-20. A message about exceeding limit (1) of premium virtual machines
21-22. Create button should be enabled
23. VM status should change to Running
24. The VM with standard OS disks
25-26. A message about exceeding limit (2) of virtual machines

**Comments:** Create lab2 first, Will create VM5 & VM6

**Cost:** 30mins

---


## Test Case 11: Create VM with limited lab policy

**Scenarios:**

Open Azure portal → Open a lab

1-24. (Similar to Test Case 10 but for lab-level policies)

**Expected Result:**

Similar to Test Case 10 but lab-scoped limits apply.

**Comments:** Create lab3 first, Will create VM7 & VM8

**Cost:** 30mins

---


## Test Case 12: Create custom image from running VM

**Scenarios:**

Open Azure portal → Open a lab

1. Find or create a Windows VM in Lab
2. Open VM by clicking the VM name
3. Click Create custom image button
4. Validate Custom image blade
5. Click OK button
6. Click Bell icon on upper right
7. Leave the window open to wait for the operation to complete
8. Click Custom images (VHDs) in Configuration and policies blade
9. Open the custom image blade by clicking the custom image name
10. Validate Modify description
11. Click OK button in Custom image details blade
12. Click Bell icon to track the operation
13. Click Overview menu, click +add button

**Expected Result:**

1. (no specific validation)
2. The VM blade should open with the title of the selected VM name.
3. A blade named Custom image will open.
4. Validate Name has same default value as machine name. 'I have run sysprep' and 'Run sysprep on virtual machine' are required.
5. Blade will close. Notification "Creating Custom image xxx".
6. Creating custom image is in progress.
7. Entry should change color to green and indicate completed.
8. New custom image should appear in the list.
9. Custom image details blade opens. Name, Author and Provisioning state can't be modified.
10. When cursor leaves the input box, OK button should enable.
11. Blade will close. Notification "updating custom image xxx".
12. Status in progress, then green (completed). Modified contents should show.
13. A base that you created in Choose a base blade.

**Cost:** 15mins

---


## Test Case 13: Delete custom image

**Scenarios:**

Open Azure portal → Open a lab

1. Find or create a custom image in lab
2. Click Configuration and policies in the menu
3. Click ... menu in Custom images blade
4. Click Delete Button
5. Click Cancel
6. Click delete button in ... menu again
7. Click Yes
8. Click the Bell icon to track the operation
9. Leave the window open to wait for the operation to complete
10. Validate Custom images list

**Expected Result:**

1. (no specific validation)
2. (no specific validation)
3. Validate that delete appears and delete button is enabled.
4. Dialog: "Are you sure you want to delete it?"
5. Dialog should close with previous values.
6. (no specific validation)
7. Notifications show 'Deleting Custom image <name>'.
8. Status should show as Deleting.
9. Entry should change to green (completed).
10. The deleted image should disappear from the list.

**Cost:** 5mins

---


## Test Case 14: Create custom image using uploaded VHD

**Scenarios:**

Open Azure portal → Open a lab

1. Open the lab by clicking the lab name
2. Click 'Configuration and policies', then click 'Custom images'
3. Click the +Add button
4. Validate Custom image blade
5. Upload a VHD using PowerShell
6. Select an existing VHD from drop down menu
7. Select an OS type.
8. Click OK button
9. Click the bell icon to track the operation
10. Click Overview menu, click +add button

**Expected Result:**

1. Lab blade should open.
2. Custom images blade will open.
3. Custom image blade with subtitle 'Add custom image' will open.
4. Name, VHD selection box, OS type selector are required. Name validation works.
5. Install Azure-PowerShell and run Add-AzureRmVhd cmdlet.
6-7. (no specific validation)
8. Notification "Creating Custom image xxx". New image should appear in list.
9. Status in progress, then green (completed).
10. New custom image appears in Choose a base blade.

**Cost:** Over 1hour

---


## Test Case 15: Bulk VM Creation

**Scenarios:**

Open Azure portal → Open a lab → Set a secret → Start VM creation process

1. Set valid parameters for VM name and user name
2. Select a password from the secret store
3. Take note of the base, VM name, user name, and password
4. Click on Advanced settings
5. Set the "Number of instances" to 3
6. Click Ok
7. Click the Create button
8. Click the Bell icon
9. Confirm that VM records appear in "My virtual machines"
10. Wait for all VMs to complete

**Expected Result:**

5. Green checkmark validation on "Number of instances" box
7-8. Notification: "Creating 3 virtual machines with base name <name>"
9. All 3 rows should appear in the list
10. All VMs statuses should change to "Running"

**Comments:** Will create 10 VMs

**Cost:** 20mins

---


## Test Case 16: Bulk VM Creation with restricted user policies

**Scenarios:**

Open Azure portal → Open a lab

1-7. Set up per-user limit of 5 VMs
8-12. Set up VM creation
13-14. Try "Number of instances" = 6
15. Set "Number of instances" to 3
16-20. Create and validate

**Expected Result:**

14. Red exclamation mark: "You cannot exceed the limit (5) of virtual machines that you can own in this lab"
15. Green checkmark
18. Notification: "Creating 11 virtual machines..."
19-20. All 3 VMs should appear and change to "Running"

**Comments:** Create lab3 first, Will create 11 VM

**Cost:** 20mins

---


## Test Case 17: Bulk VM Creation with restricted lab policies

Similar to Test Case 16 but with lab-level policy limit of 11.

**Cost:** 20mins

---


## Test Case 18: Claim a specific claimable VM

**Scenarios:**

Open Azure portal → Open a lab → Create a claimable VM

1. Click on the VM to open its Overview blade.
2. Click the Claim machine command button.
3. Wait for claim completion.
4. Click on the VM to open its Overview blade.
5. Click the Stop command button.

**Expected Result:**

1. VM is in Stopped (deallocated) state. Connect, Stop, Apply artifacts disabled. Start, Delete, Claim machine enabled.
2. Notification appears about claiming VM.
3. VM successfully claimed. Removed from Claimable, added to My virtual machines.
4. VM is Running. Connect, Stop, Delete, Apply artifacts enabled. Start disabled. Claim invisible/disabled.
5. Machine should stop successfully.

**Cost:** 20mins

---


## Test Case 19: Claim a specific failed claimable VM

**Scenarios:**

Open Azure portal → Open a lab → Create a failed claimable VM

1. Click on the VM to open its Overview blade.
2. Click the Claim machine command button.
3. Wait for claim completion.
4. Click on the VM to open its Overview blade.
5. Click the Delete command button.

**Expected Result:**

1. VM is in Failed state. Connect, Start, Stop, Apply artifacts disabled. Delete and Claim machine enabled.
2. Notification about claiming VM.
3. VM was failed claimed. Removed from Claimable, added to My virtual machines.
4. VM is in Failed state. Claim machine invisible/disabled.
5. Machine should delete successfully.

**Cost:** 20mins

---


## Test Case 20: Create lab virtual machine inside an environment

**Scenarios:**

Open Azure portal → Open a lab

1. Start Environment creation process (select Service Fabric Lab Cluster)
2. Click Add
3. Click on environment once created
4. Click on the virtual machine

**Expected Result:**

1. Notification "Creating environment <name>". Environment shows up in Overview blade.
2. (no specific validation)
3. There should be a VM nested under the environment. Auto-shutdown should be enabled for the VM.
4. This should open the lab VM blade and should be usable like a typical lab VM.

**Comments:** Pay-As-You-Go does not have Service Fabric Lab Cluster registered.

**Cost:** 25mins

---


## Test Case 21: Delete environment

**Scenarios:**

Open Azure portal → Open a lab

1. Click on the environment to delete and note the resource group name
2. Close the resource group blade
3. Click on the context menu (...) next to the environment
4. Click Delete
5. Click OK when asked for confirmation
6. Go to All resource groups blade

**Expected Result:**

5. Notification about deletion, should say succeeded eventually. Entry gone from Overview blade.
6. Resource group should no longer be found.

**Cost:** 5mins

---


## Test Case 22: Lab VM startup

**Scenarios:**

Open Azure portal → Open a lab

1. Navigate to Configuration and policies -> Auto-start
2. Enable Auto-start, set a time 5 minutes from now, with the current day enabled, and save
3. Ensure the lab has a stopped VM opted-in to lab auto-start policy
4. Return to the list of my VMs

**Expected Result:**

4. Within 1 minute of the scheduled time the stopped VM should begin starting up.

**Cost:** 10mins

---


## Test Case 23: Lab VM shutdown with skip

**Scenarios:**

Open Azure portal → Open a lab

1. Ensure the lab has a running VM opted-in to shutdown policy
2. Navigate to Configuration and policies -> Auto-shutdown
3. Enable Auto-shutdown, set time 30+ minutes from now (TIME1)
4. Enable 'Send notification ...'
5. Specified the Webhook URL with different types (Teams/Slack/Logic apps)
6. Wait until 30 minutes before TIME1
7. In the notification, select the link to skip the shutdown
8. Return to the VM list
9. Wait for TIME1 and observe VM state

**Expected Result:**

6. A notification should be received in Email/Teams/Slack
7. A webpage should open indicating auto-shutdown will be skipped
9. The VM should not be stopping

**Cost:** 2hours

---


## Test Case 24: Create an environment in a newly created lab

**Scenarios:**

Open Azure portal → Open a lab

1. Setup a repository pointing to https://dev.azure.com/mseng/DevTest/_git/ArtifactsForTesting
2. Start the VM creation flow
3. On the Base blade, select the base
4. Fill in environment name and click Create

**Expected Result:**

4. An environment is created successfully

**Comments:** Azure resource manager template folder path: /Environments

**Cost:** 15mins

---
