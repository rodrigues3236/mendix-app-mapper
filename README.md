# Mendix App Mapper

A Node.js script to extract and analyze metadata from Mendix applications using the Mendix Platform SDK.

## Description

This project connects to a Mendix application via the Mendix Platform API, creates a temporary working copy of a specified branch, and extracts detailed information about:

- **Microflows** - Business logic components organized by naming prefix (ACT, SUB, DS, and others)
- **Pages** - User interface pages in the module
- **Entities** - Data model entities and domain objects

The extracted information is displayed in a hierarchical tree format in the console, making it easy to understand the application's structure at a glance.

## Quick Start

### Prerequisites

- Node.js v18+ installed
- npm or yarn package manager
- Valid Mendix Platform Personal Access Token (PAT)
- Access to a Mendix application

### Installation

1. Clone the repository:

```bash
git clone <your-repository>
cd mendix-sdk-test
```

1. Install dependencies:

```bash
npm install
```

1. Create \.env\ file from template:

```bash
cp .env.example .env
```

1. Edit \.env\ and fill in your credentials:

```env
MENDIX_TOKEN=your_token_here
MENDIX_APP_ID=your_app_id_here
MENDIX_BRANCH_NAME=main
MODULE_NAME=YourModuleName
```

### Usage

Execute the script:

```bash
npm start
# or
npm run dev
# or
node index.js
```

## Configuration

Environment variables must be defined in \.env\ file:

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| \MENDIX_TOKEN\ | ? Yes | Mendix Platform Personal Access Token for API authentication | \7XbKkGpewsJyf...\ |
| \MENDIX_APP_ID\ | ? Yes | UUID of the Mendix application to analyze | \32884541-5881-4f4b-ab42-3087ed076cb2\ |
| \MENDIX_BRANCH_NAME\ | ? No | Git branch name (default: \main\) | \main\, \develop\, \production\ |
| \MODULE_NAME\ | ? No | Filter results to specific module | \ZFC\, \Administration\ |

### Obtaining Credentials

**MENDIX_TOKEN (Personal Access Token):**

1. Go to <https://sprintr.home.mendix.com/settings/apitokens>
2. Click "Create API token"
3. Give it a descriptive name and select appropriate scopes
4. Copy the generated token and paste it in \.env\
5. Keep this token secure - treat it like a password

**MENDIX_APP_ID (Application UUID):**

1. Go to <https://sprintr.home.mendix.com>
2. Open your application
3. The App ID is visible in the URL: \sprintr.home.mendix.com/projects/{APP_ID}\
4. Copy the UUID and paste it in \.env\

## Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| **mendixplatformsdk** | ^5.2.0 | Official Mendix Platform API client for Node.js |
| **dotenv** | ^16.3.1 | Load environment variables from \.env\ file |

## Output Format

The script displays results organized hierarchically by type and naming convention:

```bash
ZFC
+- _Microflows
+- ACT
|  +- ACT_AccountZFC_Sync
|  +- ACT_Account_Sync
+- SUB
|  +- SUB_ActionBase_Security_CanCreateAction
+- DS
|  +- DS_AccountZFC_GetCurrentUser
+- Others
|  +- DC_PageState_Create
+- _Pages
|  +- Home
+- _Entities
   +- AccountZFC
   +- ActionBase
```

## Microflow Naming Conventions

The script automatically groups microflows by their naming prefix, which typically indicates their purpose:

| Prefix | Category | Purpose | Typical Use |
|--------|----------|---------|------------|
| **ACT_** | Actions | User-triggered business logic | Form submissions, button clicks |
| **SUB_** | Subroutines | Reusable helper microflows | Validation, calculations |
| **DS_** | Data Sources | Data retrieval & filtering | List views, dropdowns |
| **Others** | Mixed | Non-standard naming | Legacy code, special purposes |

## Security Best Practices

 **Important Security Guidelines:**

### ? DO NOT

- Commit \.env\ file with real credentials to version control
- Share tokens via email or chat
- Hardcode credentials in the script
- Use production tokens in development
- Grant unnecessary permissions to tokens

### ? DO

- Use \.env.example\ as a template for sharing with team members
- Keep \MENDIX_TOKEN\ confidential and secure like a password
- Use \.gitignore\ to prevent accidental credential commits
- Consider using system environment variables in production
- Rotate tokens periodically (monthly recommended)
- Create separate tokens for different projects/environments
- Monitor token usage and revoke unused tokens

### Production Deployment

For production environments, use system environment variables:

```bash
# Linux/macOS
export MENDIX_TOKEN="your_token_here"
export MENDIX_APP_ID="your_app_id_here"
npm start

# Windows PowerShell
\="your_token_here"
\="your_app_id_here"
npm start

# Docker
docker run -e MENDIX_TOKEN=token -e MENDIX_APP_ID=id mendix-sdk-test
```

## Troubleshooting

### Issue: "MENDIX_TOKEN not configured"

**Cause:** The \.env\ file is missing or the token is not set
**Solution:**

1. Ensure \.env\ file exists in project root
2. Verify the token value is not \your_mendix_token_here\
3. Check that the token is valid and not expired

### Issue: "No such file or directory .env"

**Cause:** \.env\ file doesn't exist
**Solution:** Create it from template:

```bash
cp .env.example .env
```

### Issue: "Application not found" or "Invalid APP ID"

**Cause:** Incorrect \MENDIX_APP_ID\
**Solution:**

1. Go to <https://sprintr.home.mendix.com>
2. Open your application
3. Copy the correct UUID from the URL
4. Update \.env\ and try again

### Issue: "Module not found" or empty results

**Cause:** Wrong \MODULE_NAME\ or module doesn't exist in branch
**Solution:**

1. Check the module name in the Mendix application
2. Verify you're analyzing the correct branch
3. Module names are case-sensitive

### Issue: Script times out or runs very slowly

**Cause:** Large application, network issues, or API rate limiting
**Solution:**

1. Check your internet connection
2. Try again in a few moments
3. API calls can take 30+ seconds for large applications

### Issue: "Permission denied" error

**Cause:** Token lacks necessary permissions
**Solution:**

1. Go to token settings at sprintr.home.mendix.com
2. Verify the token has API access
3. Create a new token with proper permissions

## Examples

### Analyze Different Modules

```bash
# Analyze Administration module
MODULE_NAME=Administration npm start

# Analyze custom module
MODULE_NAME=MyCustomModule npm start
```

### Analyze Different Branches

```bash
# Analyze development branch
MENDIX_BRANCH_NAME=develop npm start

# Analyze production branch
MENDIX_BRANCH_NAME=production npm start
```

### Extract to File

```bash
# Save output to results.txt
npm start > results.txt 2>&1

# Save as JSON (requires script modification)
npm start | jq . > results.json
```

### Multiple Applications

```bash
# Analyze first application
MENDIX_APP_ID=app1-uuid MENDIX_TOKEN=token1 npm start

# Analyze second application
MENDIX_APP_ID=app2-uuid MENDIX_TOKEN=token2 npm start
```

## Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch (\git checkout -b feature/improvement\)
3. Commit your changes (\git commit -m 'Add improvement'\)
4. Push to the branch (\git push origin feature/improvement\)
5. Submit a pull request with clear descriptions

## License

MIT License - Feel free to use this project for any purpose

## Support & Resources

- **Mendix SDK Documentation:** <https://docs.mendix.com/apidocs-mxsdk/>
- **Mendix Platform:** <https://sprintr.home.mendix.com>
- **Node.js Guide:** <https://nodejs.org/docs/>
- **API Token Management:** <https://sprintr.home.mendix.com/settings/apitokens>

## Important Notes

- The script creates **temporary working copies** that are automatically cleaned up
- **No modifications** are made to your application
- **Read-only** access - safe to run on production applications
- API calls may take **30+ seconds** depending on application size
- Results are displayed in **real-time** as they're retrieved
- The script requires **internet connection** to access Mendix Platform API
- Temporary working copies may be subject to **rate limiting**

## Changelog

### v1.0.0 (2026-05-20)

- Initial release
- Extract microflows, pages, and entities
- Support for module filtering
- Hierarchical tree display
- ESM module support
- Full environment variable validation
