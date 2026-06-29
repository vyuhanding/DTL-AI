# DTL P2 Test Cases

> Source: OneNote - Jie @ Microsoft > Azure DevTest Lab > DevTest Labs > P2
> Date: Monday, June 10, 2019

## Table of Contents

| No. | Testcase Name | Cost (time/person) |
|-----|--------------|-------------------|
| 1 | Pin a lab and open from pin | 2mins |
| 2 | VM creation blade inputs and behavior | 5mins |
| 3 | Apply artifacts to Windows VM | 10mins |
| 4 | Manually shutdown VM | 3mins |
| 5 | Create Formula from scratch | 5mins |
| 6 | Create Formula from an existing VM | 5mins |
| 7 | Create VM from formula | 5mins |
| 8 | Update Formula | 10mins |
| 9 | Create VMs with machine size policy | 10mins |
| 10 | Create VMs with limited user policy | 30mins |
| 11 | Create VM with limited lab policy | 30mins |
| 12 | Create custom image from running VM | 15mins |
| 13 | Delete custom image | 5mins |
| 14 | Create custom image using uploaded VHD | Over 1hour |
| 15 | Bulk VM Creation | 20mins |
| 16 | Bulk VM Creation with restricted user policies | 20mins |
| 17 | Bulk VM Creation with restricted lab policies | 20mins |
| 18 | Claim a specific claimable VM | 20mins |
| 19 | Claim a specific failed claimable VM | 20mins |
| 20 | Create lab virtual machine inside an environment | 25mins |
| 21 | Delete environment | 5mins |
| 22 | Lab VM startup | 10mins |
| 23 | Lab VM shutdown with skip | 2hours |
| 24 | Create an environment in a newly created lab | 15mins |
| 25 | Configure and validate Autoshutdown on existing Compute VM with email notification | 1hour |
| 26 | Apply artifacts to Linux VM | 25mins |
| 27 | Unclaim a VM | - |
| 28 | Lab announcement | - |
| 29 | Save Mandatory artifacts | 10mins |
| 30 | Create Formula with Artifacts | 20mins |
| 31 | Create VM using Formula with multiple instances | - |
| 32 | Create linux VM with SSH key | - |
| 33 | Configure resource group settings for VMs in lab | - |
| 34 | Turn on/off subnet settings in the Lab Vnet page | 25mins |
| 35 | Apply artifacts during VM creation | 20mins |
| 36 | Set expire date for a VM | - |
| 37 | Create custom image from sysprep or deprovision VM | - |
| 38 | Configure a SIG for my lab | - |
| 39 | SIG: Create VMs using images and update formula | - |
| 40 | SIG: Reflect changes of images in DTL | 5mins |
| 41 | SIG: Select image version for VM creation | - |
| 42 | SIG: Delete Lab with deleted SIG | 3mins |
| 43 | Enable MSIs on lab virtual machines | 30mins |
| 44 | Manage data disks for lab VMs | - |
| 45 | Encrypt OS disks in lab with customer-managed key | - |

---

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

## Test Case 25: Configure and validate Autoshutdown on existing Compute VM with email notification

**Scenarios:**

Open Azure portal

1. Navigate to an Azure VM which is not part of a lab
2. If stopped, start the VM
3. From the menu, select Auto-shutdown
4. Enable Auto-shutdown, set a time 35 minutes from now
5. Enable notification, enter an invalid email
6. Enter a valid email, then save
7. Check your inbox

**Expected Result:**

2. VM is running
5. Ensure validation message appears
7. Approximately 30 minutes prior to scheduled time, an email with delay and skip should be received.

**Cost:** 1hour

---

## Test Case 26: Apply artifacts to Linux VM

**Scenarios:**

Open Azure portal → Open a lab

1. Ensure the lab VNet has not been configured to disallow public IP addresses
2. Find or create a Linux VM (rotate among Ubuntu, CoreOS)
3. Once the VM is successfully created, click the VM name
4. Click Apply Artifacts
5. Make sure you can search artifacts
6. Select and click one or more products (e.g. NodeJs, Docker)
7. Click OK under Selected artifacts blade
8. Click Apply in Apply Artifacts blade
9. Click bell icon
10. Wait for completion
11. Connect to the VM using Putty
12. Navigate to /etc and look for application directory (e.g. `whereis nodejs`)

**Expected Result:**

3. Blade opens with VM name title
4. "Apply artifacts" blade opens
6. Shows "artifacts selection updated", numbers match
8-9. Shows "Applying artifact(s) to <VM name>"
10. Status In Progress, then green (completed)
12. Validate the artifact(s) are installed on the VM

**Cost:** 25mins

---

## Test Case 27: Unclaim a VM

**Scenarios:**

Open Azure portal → Open a lab

1. Find or Create a VM and make sure it's Running
2. After the VM is created, open the LabVM
3. Click on Unclaim command on the top of the blade
4. The VM should get shutdown and move to Claimable Virtual machines Grid

**Expected Result:**

3. The VM should get claimed (unclaimed)
4. VM moves to Claimable grid

---

## Test Case 28: Lab announcement

**Scenarios:**

Open Azure portal → Open a lab

1. Navigate to Configuration and policies -> Lab announcement
2. Enable announcement, set expiration date, type title and text, then save
3. Wait until the expiration date/time is reached

**Expected Result:**

2. Lab announcement should show up in the lab overview page
3. Lab announcement should disappear without refreshing the page

---

## Test Case 29: Save Mandatory artifacts

**Scenarios:**

Open Azure portal → Open a lab

1. Navigate to Configuration and policies -> Mandatory artifacts
2. Set Windows/Linux artifacts
3. Click Save button
4. Create VM in this lab

**Expected Result:**

3. Mandatory artifacts are saved successfully
4. After VM created, validate the artifacts installed to the VM

**Cost:** 10mins

---

## Test Case 30: Create Formula with Artifacts

**Scenarios:**

Open Azure portal → Open a lab

1. Find and open the desired lab
2. Click Formulas (reusable bases) menu
3. Click + add button
4. Choose base (e.g. Visual Studio Enterprise 2017)
5. Enter valid Formula name
6. In Artifacts Selection, add 2 Artifacts, click Ok
7. Open Artifacts again, remove one artifact, click Ok.
8. Click submit to create Formula
9. Click bell icon
10. Wait for completion
11. Start VM creation and select the formula

**Expected Result:**

8. Blade closes, notification appears
9. Status In Progress
10. Created formula in list
11. Validate VM installed the artifact made during formula creation

**Cost:** 20mins

---

## Test Case 31: Create VM using Formula with multiple instances

**Scenarios:**

1-8. Create a formula
9. Start VM creation and select the formula
10. Change the number of instances to 2

**Expected Result:**

10. Validate 2 VMs created, selects match formula choices

---

## Test Case 32: Create linux VM with SSH key

**Scenarios:**

Open Azure portal → Open a lab

1. Click +Add button
2. Search "Linux"
3. Select a base from list
4. Set VM name and user name
5. Select SSH public key for Authentication
6. Paste SSH Key
7. If you don't have SSH Key, generate from GitHub
8. Click Submit
9-14. Standard VM creation validation steps
15. Connect to the VM using the SSH Key

**Expected Result:**

15. Can be connected successfully.

---

## Test Case 33: Configure resource group settings for VMs in lab

**Scenarios:**

Open Azure portal → Open a lab

1. Create a VM
2. Navigate to Configuration and policies -> lab settings
3. Click options "All virtual machines in one resource group" and "No change in resource group allocation."
4-10. Test different RG allocation settings

**Expected Result:**

Validate backing RGs created by DTL, reader role assigned, VMs created in correct RGs.

---

## Test Case 34: Turn on/off subnet settings in the Lab Vnet page

**Scenarios:**

Open Azure portal → Open a lab

1. Create a VM
2-4. Navigate to Virtual networks -> Lab Subnet
5. Set disallow create VM
6. Allow create VM and allow public IP, but disable shared IP
7. Enable shared IP, but disallow public IP
8. Allow public IP, set max VMs per user: 3
9. Start create 4 VMs

**Expected Result:**

5. Can't create any type VM (shared/public/private)
6. Can't create shared ip VM, but can create public & private ip VM
7. Can't create public ip VM, but can create shared & private ip VM
9. Message about exceeding limit (3) for selected subnet

**Comments:** Will create 3 VMs

**Cost:** 25mins

---

## Test Case 35: Apply artifacts during VM creation

**Scenarios:**

Open Azure portal → Open a lab → Set a user secret

1. Set valid VM parameters
2. Select a password from the secret store
3. Click "Add or Remove Artifacts"
4. Add 1 or more artifacts (e.g.: chrome, 7-zip)
5. For Windows VM: Add "Test Parameter Types" with "Force Fail" = true
6. Configure IP address "Public/Private/Shared"
7. Click Create
8-10. Standard creation validation
11. Navigate to Extensions, delete CSE, re-apply artifacts, check CSE again
12. Delete all artifacts and check CSE again
13. Apply a failed artifact and apply artifacts again

**Expected Result:**

12. Selected "Test Parameter Types" install failed, other artifacts succeeded
13. Re-apply: CSE will reappear
14. CSE still exists after deleting all artifacts
15. Apply Artifacts works even with older CSE instance (from previous failed apply)

**Cost:** 20mins

---

## Test Case 36: Set expire date for a VM

**Scenarios:**

1. Set valid VM parameters
2. Click "Advanced Settings"
3. Set expire date under "Automatic delete options"
4. Click submit
5. Check the VM is deleted at expire date time

---

## Test Case 37: Create custom image from sysprep or deprovision VM

**Scenarios:**

1. Find or create a Windows/Linux VM
2. Open VM blade
3. Click Create custom image button
4. Validate Custom image blade

**Expected Result:**

1. Check whether run sysprep or deprovision on the VM
4. Validate Name, sysprep options required with red asterisk

---

## Test Case 38: Configure a SIG for my lab

Attach/detach shared image galleries, enable/disable images for VM creation. Test with both generalized and specialized images.

1-17. Full SIG attach/detach/whitelist workflow
18. Repeat with specialized images

---

## Test Case 39: SIG - Create VMs using images and update formula

1-8. Create VMs from SIG images, create formulas, delete image versions, test error handling
9. Repeat with specialized images
10. Update generalized formula to specialized

---

## Test Case 40: SIG - Reflect changes in DTL

1-7. Add/remove images in SIG and validate DTL blade reflects changes

**Cost:** 5mins

---

## Test Case 41: SIG - Select image version for VM creation

1-8. Test multiple image versions, latest vs specified version

---

## Test Case 42: SIG - Delete Lab with deleted SIG

1-5. Delete backing SIG, then delete lab

**Expected Result:** The operation should succeed with no failures

**Cost:** 3mins

---

## Test Case 43: Enable MSIs on lab virtual machines

1-11. Add/remove managed identities and validate on compute VMs

**Cost:** 30mins

---

## Test Case 44: Manage data disks for lab VMs (TEST CASE 1082283)

1-16. Full data disk lifecycle: attach, detach, cross-VM, delete

---

## Test Case 45: Encrypt OS disks in lab with customer-managed key

1-13. Full CMK encryption workflow including DES creation, role assignment, and validation
