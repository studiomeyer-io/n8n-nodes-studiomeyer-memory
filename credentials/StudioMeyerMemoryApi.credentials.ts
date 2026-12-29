import {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

/**
 * StudioMeyer Memory API credentials.
 *
 * Two auth modes:
 *   - apiKey: paste a key from the Memory portal
 *   - oauth2: paste an access token issued through a PKCE flow
 *
 * Both target the same hosted MCP endpoint at memory.studiomeyer.io/mcp-base.
 * Self-hosted deployments override `baseUrl` (e.g. https://memory.example.com).
 */
export class StudioMeyerMemoryApi implements ICredentialType {
	name = 'studioMeyerMemoryApi';

	displayName = 'StudioMeyer Memory API';

	// eslint-disable-next-line n8n-nodes-base/cred-class-field-documentation-url-miscased
	documentationUrl = 'https://studiomeyer.io/en/services/memory';

	icon = 'file:studiomeyer.svg' as const;

	properties: INodeProperties[] = [
		{
			displayName: 'Server URL',
			name: 'baseUrl',
			type: 'string',
			default: 'https://memory.studiomeyer.io',
			placeholder: 'https://memory.studiomeyer.io',
			description:
				'Base URL of the Memory server. Use the default for the hosted SaaS, or your own URL for self-hosted deployments.',
			required: true,
		},
		{
			displayName: 'Authentication',
			name: 'authMode',
			type: 'options',
			options: [
				{ name: 'API Key', value: 'apiKey' },
				{ name: 'OAuth 2.1 Access Token', value: 'oauth2' },
			],
			default: 'apiKey',
			description:
				'Choose API Key to use a key from the Memory portal or OAuth 2.1 to paste a pre-issued access token.',
		},
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			placeholder: 'Memory API key',
			description:
				'Sign in at https://studiomeyer.io/en/portal/memory and create a Memory API key for your account. Paste it here.',
			displayOptions: { show: { authMode: ['apiKey'] } },
		},
		{
			displayName: 'OAuth Access Token',
			name: 'accessToken',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			description:
				'Paste an OAuth 2.1 access token issued through a PKCE flow. See https://memory.studiomeyer.io/.well-known/oauth-authorization-server for the endpoints.',
			displayOptions: { show: { authMode: ['oauth2'] } },
		},
		{
			displayName: 'Allow Private Network',
			name: 'allowPrivateNetwork',
			type: 'boolean',
			default: false,
			description:
				'Whether to allow private/loopback hostnames (127.0.0.1, RFC1918 ranges, .local, link-local). Off by default to prevent SSRF. Enable for self-hosted Memory inside the same Docker network.',
		},
		{
			displayName: 'Request Timeout (ms)',
			name: 'requestTimeoutMs',
			type: 'number',
			typeOptions: { minValue: 1000, maxValue: 300000 },
			default: 30000,
			description: 'Per-call timeout in milliseconds. Default 30 seconds, max 5 minutes.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization:
					'={{ "Bearer " + ($credentials.authMode === "oauth2" ? $credentials.accessToken : $credentials.apiKey) }}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{ $credentials.baseUrl }}',
			url: '/health',
			method: 'GET',
		},
	};
}
