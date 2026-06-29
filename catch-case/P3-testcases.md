# DTL P3 Test Cases

> Source: OneNote - Jie @ Microsoft > Azure DevTest Lab > DevTest Labs > P3
> Date: Thursday, June 13, 2019

## Table of Contents

| No. | Testcase Name | Cost (time/person) |
|-----|--------------|-------------------|
| 1 | Find lab in all resources | 2mins |
| 2 | Delete formula | 5mins |
| 3 | Claim any VM when there are failed VMs | 10mins |
| 4 | Multiple people claim any VMs | 10mins |
| 5 | Setup repository for environment creation templates | 10mins |
| 6 | Create Service Fabric Lab Cluster | 10mins |
| 7 | Create shared IP VMs with the same/different size and subnet | 25mins |
| 8 | Configure Remote desktop connection settings | - |
| 9 | Enable browser connect in my lab | - |
| 10 | Import one VM with disks to another lab | - |
| 11 | Encrypt Artifact result data with CMK | - |
| 12 | Network isolated lab | - |
| 13 | Create secret with same name as soft deleted one | - |
| 14 | Private repository expired token | - |
| 15 | Lab Missing Key vault | - |
| 16 | VM Creation - Default VM Size Tests | - |
| 17 | Create and use lab secrets in the DevTest lab | - |

---

## Test Case 1: Find lab in all resources

**Scenarios:**

Open Azure portal

1. Press the Forward slash key (G+/) to put keyboard focus in the "Search resources" box
2. Type the name of a lab to find that you know appears in the list
3. Click that item to open it.

**Expected Result:**

1. (no specific validation)
2. The resource should appear in the list and be identified as a "DEVTEST LAB".
3. The lab blade should open.

**Cost:** 2mins

---

## Test Case 2: Delete formula

**Scenarios:**

Open Azure portal → Open a lab → Find a formula

1. Right-click, or click "..." to the right of the formula
2. Select Delete
3. Click No
4. Delete again, and select Yes

**Expected Result:**

1. (no specific validation)
2. User is prompted with "Are you sure you want to delete it?"
3. Formula is not deleted
4. A notification will appear showing the formula is deleting. After that, the formula disappears from the list.

**Cost:** 5mins

---

## Test Case 3: Claim any VM when there are failed VMs

**Scenarios:**

Open Azure portal → Open a lab

1. Create a failed claimable VM
2. Create a claimable VM
3. Click the Claim any command button.
4. Wait for claim completion.
5. Click on the claimed VMs to open its Overview blade.
6. Click the Stop command button.

**Expected Result:**

1-2. (setup steps)
3. A notification should inform you that a random machine is being claimed.
4. The notification should change to say the VM was successfully claimed. The only successful VM should be removed from the Claimable virtual machines grid and added to the My virtual machines grid. The Claim any command button should be disabled.
5-6. (no specific validation)

**Cost:** 10mins

---

## Test Case 4: Multiple people claim any VMs

**Scenarios:**

Open Azure portal → Open a lab

1. Create a claimable VM
2. Repeat step 1 so that you have a VM for half the number of people testing (if you have four people testing, make 2 claimable VMs).
3. Have all of the testers click the Claim any command button.
4. Wait for claim completion.

**Expected Result:**

1-2. You should have 2 claimable VMs in a stopped state.
3. A notification should inform you that a random machine is being claimed.
4. Half of the testers should get a successful notification and half should get a failure. For each success: VM disappeared from claim and appeared in my VMs. For everyone else: it disappeared from claim and is only visible on the All VMs blade.

**Cost:** 10mins

---

## Test Case 5: Setup repository for environment creation templates

**Scenarios:**

Open Azure portal → Open a lab

1. Click on Configuration and policies
2. Click on Repositories
3. Click on Add
4. Enter a name for the repository
5. Enter the Git clone URI (https://dev.azure.com/mseng/DevTest/_git/ArtifactsForTesting)
6. Create a PAT from https://dev.azure.com/mseng/_usersSettings/tokens with read-only access to Code
7. Enter the Personal Access token
8. Enter /Environments for the Azure Resource Manager template folder path
9. Click Save
10. Validate ARM templates appear in the new VM blade when selecting an image

**Expected Result:**

9. Banner says "Validating and Saving", then "Saved". Another entry in the Repositories list. Status says Enabled.
10. ARM templates visible.

**Cost:** 10mins

---

## Test Case 6: Create Service Fabric Lab Cluster

**Scenarios:**

Open Azure portal → Open a lab

1. Navigate to Configuration and policies -> Auto-start
2. Enable Auto-start and save
3. Start Environment creation process (select Fabric cluster)
4. Enter the name of the environment
5. Enter valid parameters for user name and password
6. Enter a valid certificate, certificatePassword, certificateThumbprint
7. Click Add
8. Click on the SF cluster once the environment is created
9. Click Auto start / Auto shutdown

**Expected Result:**

6. Blade closes and notification "Creating environment <name>" appears. Environment shows up in Overview blade.
8-9. Blade opens and should be able to set schedules

**Cost:** 10mins

---

## Test Case 7: Create shared IP VMs with the same/different size and subnet

**Scenarios:**

Open Azure portal → Open a lab

1. Start VM creation process
2. Set valid VM parameters
3. Choose a VM size, configure the VM IP as shared
4. Click Submit
5. Create a shared IP VM with the same size and subnet
6. Create a new shared IP VM with different size, but same subnet
7. Create a new shared IP VM with different subnet, but same size

**Expected Result:**

5. They use the same backing RG; AvSet, LB and PublicIP are created in the RG
6. A new RG is created with AvSet, LB and Public IP
7. A new RG is created with AvSet, LB and Public IP (add subnet via Configuration and policies -> Virtual networks if needed)

**Comments:** Will create 4 VMs

**Cost:** 25mins

---

## Test Case 8: Configure Remote desktop connection settings

**Scenarios:**

Open Azure portal → Open a lab

1. Create a Windows VM in this lab
2. Navigate to Configuration and policies -> lab settings
3. Click Connect button to download the RDP file
4. Change the configurations with valid values
5. Create a Windows VM in this lab
6. Click Connect to download the RDP file

**Expected Result:**

2. You can see 'Remote desktop connection' option. Default values: {Connection speed: Detect connection quality automatically} {Gateway hostname: undefined} {Gateway token secret: undefined}
3. RDP file settings match default.
4. Form validation works, valid values saved.
6. RDP file settings match the Lab's configuration.

---

## Test Case 9: Enable browser connect in my lab

**Scenarios:**

Open Azure portal

1. Create a VNet with AzureBastionSubnet; Create a Bastion Host based on the Vnet
2. Navigate to Bastions and add a Bastion Host
3. Create a lab in same region as the Bastion Host
4. Navigate to Configuration and policies -> Virtual networks
5. Add the Bastion Host virtual network
6. Turn on 'Use in Virtual Machine creation' for the Bastion Host subnet
7. Navigate to Configuration and policies -> Browser connect (Preview)
8. Create a lab VM with Bastion Host virtual network and subnet
9. Select 'On' for 'Browser access (Preview)' and save
10. Validate 'Browser connect' shows 'Yes'
11. Navigate to virtual machine overview blade
12. Click 'Browser connect'
13. Select 'Open in new window' and login
14. Try to log in again with 'Open in new window' unchecked

**Expected Result:**

4. Can add Bastion Host virtual network
5. Can only attach one shared image gallery
6-7. See proper blurbs about browser access and Bastion
9. Browser connect shows 'Yes' on VM overview
10-11. Can connect using Bastion experience
12-13. Can login in new browser window
14. Can login in current page window

---

## Test Case 10: Import one VM with disks to another lab

**Scenarios:**

1. Create 2 labs in same subscription, create at least 1 VM
2. Attach 1 SSD disk and 1 standard disk to the VM
3. Download the import scripts
4. Run the import command with proper parameters
5. Check the resources

**Expected Result:**

4. Command returns success
5. VM copied to destination lab with both disks attached

**Comments:**
- Check PowerShell version: `(Get-Host).Version`
- Script: https://github.com/Azure/azure-devtestlab/tree/master/samples/DevTestLabs/Scripts/ImportVirtualMachines
- Command: `./ImportVirtualMachines.ps1 -SourceSubscriptionId "<ID>" -SourceDevTestLabName "<Name>" -SourceVirtualMachineName "<VMName>" -DestinationSubscriptionId "<ID>" -DestinationDevTestLabName "<Name>" -DestinationVirtualMachineName "<Optional new name>"`
- Run: `Set-executionpolicy -scope process bypass`

---

## Test Case 11: Encrypt Artifact result data with CMK

**Scenarios:**

Open Azure portal → Open a Lab

1. Create a VM and apply artifacts
2. Check the storage account of the lab
3. Delete last VM and create another VM
4. Apply artifacts
5. Check the storage account
6. Execute ClearArtifactResults action and check storage
7. Apply artifacts again
8. Manually remove some result documents from storage and validate Managed artifacts blade
9. Create a Key Vault with a key in the same resource group
10. Click Encryption/vault and key, click Save
11. Click Lifecycle Management, add rule for 90 days delete

**Expected Result:**

2. Artifact result document is created in storage
3. Artifact result document is also deleted in storage
5. Artifact result document is created
6. Respective documents are cleared
8. No logs shown since deleted
10. KVs grouped by RG in dropdown; Storage encrypted with key
11. Rule added successfully

---

## Test Case 12: Network isolated lab

**Scenarios:**

1. Create network isolated lab
2-4. Create lab with isolated resource and existing VNet
5. Check key vault networking settings
6. Disable 'Allow Azure services...' in storage account, create formula
7. Enable 'Allow Azure services...', create formula again
8. Create VM and apply artifacts
9. Add virtual network/subnet to storage account networking
10. Apply artifacts again
11. Try to download artifact result from local PC
12. Try to download from a VM using the isolated network

**Expected Result:**

6. Formula fails: "DevTest Labs is unable to access the lab storage account..."
7. Formula succeeds
8. VM succeeds but artifacts fail (403)
10. Artifacts succeed after adding network
11. Cannot access (403 error)
12. Download succeeds

---

## Test Case 13: Create secret with same name as soft deleted one

**Scenarios:**

Open Azure portal

1. Find a lab, go to My secrets
2. Add a new secret
3. Check key vault Properties, ensure soft delete is enabled
4. Delete secret, add new with same name, create VM with it
5. Disable secret recover permission for Azure Lab services
6. Add secret, delete it, create new with same name

**Expected Result:**

4. Add new secret succeeds. Create VM succeeds.
6. Add new secret fails: "Secret xxx in vault is currently in a deleted but recoverable state."

---

## Test Case 14: Private repository expired token

**Scenarios:**

Open Azure portal

1. Create a Private artifact repository using GitHub and Environment repository
2. Make sure repository is enabled and saved
3. Create a formula and add artifacts from private repository
4. Add mandatory artifacts to the lab
5. Delete the PAT token used for the repository
6. Create a lab VM using artifacts from the public repository
7. Modify the formula created above and create a new formula
8. Check Mandatory artifacts blade

**Expected Result:**

5. After deleting PAT, relevant pages have a warning
6. Tests if CreateVm flow handles the exception
7. Tests if create formula flow can handle the exception
8. Covers invalid repository loaded on artifact shopping cart blade

---

## Test Case 15: Lab Missing Key vault

**Scenarios:**

Open Azure portal

1. Create a Lab, add user saved secrets
2. Delete all Key Vaults of the lab under the resource group
3. Click My secrets to see the blade crash
4. Create a VM using the lab with the missing key vault

**Expected Result:**

4. Should allow VM creation even though key vault request failed. VM is created successfully.

---

## Test Case 16: VM Creation - Default VM Size Tests

**Scenarios:**

Open Azure portal

1. Create a DTL
2. Try creating a x64 Gen1 or Gen2 Virtual Machine
3. Cancel the VM creation
4. Try creating an Arm64 Virtual Machine
5. Cancel the VM creation
6. Go to Configuration and Policies, change to "Allowed Sizes"
7. Select few VM Sizes including Standard_D4s_v5 and Standard_D4pds_v6
8. Try creating an x64 Gen1 or Gen2 VM
9. Try creating an Arm64 VM
10. Remove Standard_D4s_V5 and Standard_D4pds_v6 from allowed sizes
11. Try creating an x64 VM
12. Try creating an Arm64 VM
13. Remove all Arm64 images from allowed sizes
14. Try creating an Arm64 VM

**Expected Result:**

2. Default VM Size should be Standard_D4s_V5
4. Default VM Size should be Standard_D4pds_v6
8. Default should be Standard_D4s_V5
9. Default should be Standard_D4pds_v6
11. Default should be one of x64 from allowed list
12. Default should be one of arm64 from allowed list
14. Should select x64 by default but creation should fail with error

---

## Test Case 17: Create and use lab secrets in the DevTest lab

**Scenarios:**

Open Azure portal

1. Create a user secret (not default password)
2. Go to Configuration and policies -> Lab secrets -> Add
3. Input invalid Name, invalid Value, don't select any Scope
4. Cancel and click Add again
5. Input valid Name, Value and select all scopes (Formulas & VMs; Artifacts; Use as default password). Create.
6. Validate you can go to key vault blade by clicking lab secret name
7. Create a VM and select "Use a saved secret"
8. Create a formula and select "Use a saved secret"
9. Edit lab secret - don't set as default password. Check Create VM and Create formula blades.
10. Create a user secret as default password. Check Create VM and Create formula blades.
11. Edit lab secret and set as default password again. Check blades.
12. Add another lab secret and set as default password.
13. Apply "Reset VM Password" artifact using a lab secret
14. Edit all lab secrets and remove "Artifacts" scope. Check Reset VM Password page.
15. Delete the lab secret.

**Expected Result:**

3. Check the error message
5. Lab secret created successfully with correct details
7. Default "Secret" dropdown value is lab secret. Can connect to VM.
8. Default "Secret" dropdown value is lab secret.
9. Default dropdown is blank in both blades.
10. Create VM default is user secret. Create formula default is blank.
11. Create VM default is user secret. Create formula default is lab secret.
12. Old lab secret is no longer default password.
13. VM password can be changed to lab secret password.
14. Lab Secrets no longer in "Pick a secret" list.
