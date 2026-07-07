# Champ Throw Chat Agent for Netlify

## Important deployment note

Use **Import from Git** in Netlify. Do not use the basic drag-and-drop Netlify Drop workflow for this project, because the AI chat depends on a Netlify Function that must be built.

## Recommended deployment

1. Unzip this project.
2. Upload the contents to a GitHub repository. `netlify.toml`, `package.json`, `public`, and `netlify` must be at the repository root.
3. In Netlify, choose **Add new site > Import an existing project**.
4. Connect the GitHub repository.
5. Netlify should detect:
   - Build command: `npm run build`
   - Publish directory: `public`
   - Functions directory: `netlify/functions`
6. Deploy.
7. In **Site configuration > Environment variables**, add:
   - `OPENAI_API_KEY` = your secret API key
   - `OPENAI_MODEL` = `gpt-4.1-mini`
8. Trigger a new deploy after saving the environment variables.

## Test the function

Open this path on the deployed site:

`/.netlify/functions/chat`

A browser GET request should return a JSON `Method not allowed` response. That confirms the function exists. The chat itself sends POST requests.

## Common failures

- **Page not found:** Netlify is not using `public` as the publish directory, or the repository has an extra parent folder.
- **Chat is not connected:** `OPENAI_API_KEY` is missing, scoped incorrectly, or the site was not redeployed after adding it.
- **OpenAI error about billing/quota:** API billing or credits are not active. ChatGPT Plus does not include API usage.
- **Function 404:** The project was deployed through drag-and-drop rather than built from Git, or the functions directory was not detected.
