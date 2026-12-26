import type {
	IDataObject,
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';

export class ApiCanvas implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'API Canvas',
		name: 'apiCanvas',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"]}}',
		description:
			'Unified REST API for 600+ cloud AI video, image, 2K/4K upscale & audio endpoints (instant auto-refund on failure)',
		defaults: { name: 'API Canvas' },
		inputs: ['main'],
		outputs: ['main'],
		credentials: [{ name: 'apiCanvasApi', required: true }],
		properties: [
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				default: 'generateVideo',
				options: [
					{ name: 'List Models', value: 'listModels', description: 'Fetch live online endpoints & pricing notes' },
					{ name: 'Quote Cost', value: 'quote', description: 'Zero-charge pre-flight quote (/v1/quote)' },
					{ name: 'Generate Image', value: 'generateImage', description: 'Submit cloud image generation job' },
					{ name: 'Generate Video', value: 'generateVideo', description: 'Submit cloud text/image-to-video job' },
					{ name: 'Generate Audio / Music', value: 'generateAudio', description: 'Submit cloud music/BGM/SFX job' },
					{ name: 'Get Task & Download URL', value: 'getTask', description: 'Check task status & fetch signed output URLs' },
				],
			},
			{
				displayName: 'Kind',
				name: 'kind',
				type: 'options',
				default: 'video',
				displayOptions: { show: { operation: ['listModels'] } },
				options: [
					{ name: 'All', value: 'all' },
					{ name: 'Video', value: 'video' },
					{ name: 'Image', value: 'image' },
					{ name: 'Audio', value: 'audio' },
				],
			},
			{
				displayName: 'Model ID',
				name: 'modelId',
				type: 'string',
				default: '',
				required: true,
				displayOptions: { show: { operation: ['quote', 'generateImage', 'generateVideo', 'generateAudio'] } },
				placeholder: 'prod_xxxxxxxx (from List Models or Model Plaza)',
			},
			{
				displayName: 'Prompt',
				name: 'prompt',
				type: 'string',
				typeOptions: { rows: 3 },
				default: '',
				displayOptions: { show: { operation: ['quote', 'generateImage', 'generateVideo', 'generateAudio'] } },
			},
			{
				displayName: 'Aspect Ratio',
				name: 'ratio',
				type: 'string',
				default: '16:9',
				displayOptions: { show: { operation: ['quote', 'generateImage', 'generateVideo'] } },
			},
			{
				displayName: 'Resolution / Size',
				name: 'size',
				type: 'string',
				default: '720P',
				displayOptions: { show: { operation: ['quote', 'generateImage', 'generateVideo'] } },
			},
			{
				displayName: 'Duration (Seconds)',
				name: 'duration',
				type: 'number',
				default: 5,
				displayOptions: { show: { operation: ['quote', 'generateVideo'] } },
			},
			{
				displayName: 'Reference Image URLs (comma-separated HTTPS)',
				name: 'imageUrls',
				type: 'string',
				default: '',
				displayOptions: { show: { operation: ['generateImage', 'generateVideo'] } },
			},
			{
				displayName: 'Generate Synchronized Audio',
				name: 'generateAudio',
				type: 'boolean',
				default: false,
				displayOptions: { show: { operation: ['generateVideo'] } },
			},
			{
				displayName: 'Audio Mode',
				name: 'audioMode',
				type: 'options',
				default: 'inspiration',
				displayOptions: { show: { operation: ['generateAudio'] } },
				options: [
					{ name: 'Inspiration', value: 'inspiration' },
					{ name: 'Custom Lyrics', value: 'custom' },
					{ name: 'Sound Effect', value: 'sound' },
				],
			},
			{
				displayName: 'Instrumental Only',
				name: 'makeInstrumental',
				type: 'boolean',
				default: true,
				displayOptions: { show: { operation: ['generateAudio'] } },
			},
			{
				displayName: 'Idempotency Key (requestKey)',
				name: 'requestKey',
				type: 'string',
				default: '',
				displayOptions: { show: { operation: ['generateImage', 'generateVideo', 'generateAudio'] } },
				description: 'Optional 8-100 char business key to prevent duplicate charges on retries',
			},
			{
				displayName: 'Task ID',
				name: 'taskId',
				type: 'string',
				default: '',
				required: true,
				displayOptions: { show: { operation: ['getTask'] } },
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const creds = await this.getCredentials('apiCanvasApi');
		const baseUrl = String(creds.baseUrl || 'https://api.apihuabu.cc').replace(/\/$/, '');
		const results: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			const operation = this.getNodeParameter('operation', i) as string;
			let data: IDataObject = {};

			if (operation === 'listModels') {
				const kind = this.getNodeParameter('kind', i) as string;
				const qs = kind !== 'all' ? `?kind=${encodeURIComponent(kind)}` : '';
				data = (await this.helpers.httpRequestWithAuthentication.call(this, 'apiCanvasApi', {
					method: 'GET',
					url: `${baseUrl}/v1/models${qs}`,
					json: true,
				})) as IDataObject;
			} else if (operation === 'quote') {
				const body: IDataObject = {
					modelId: this.getNodeParameter('modelId', i) as string,
					prompt: this.getNodeParameter('prompt', i) as string,
					ratio: this.getNodeParameter('ratio', i) as string,
					size: this.getNodeParameter('size', i) as string,
					duration: this.getNodeParameter('duration', i) as number,
				};
				data = (await this.helpers.httpRequestWithAuthentication.call(this, 'apiCanvasApi', {
					method: 'POST',
					url: `${baseUrl}/v1/quote`,
					body,
					json: true,
				})) as IDataObject;
			} else if (operation === 'generateImage' || operation === 'generateVideo') {
				const body: IDataObject = {
					modelId: this.getNodeParameter('modelId', i) as string,
					prompt: this.getNodeParameter('prompt', i) as string,
					ratio: this.getNodeParameter('ratio', i) as string,
					size: this.getNodeParameter('size', i) as string,
				};
				if (operation === 'generateVideo') {
					body.duration = this.getNodeParameter('duration', i) as number;
					body.generateAudio = this.getNodeParameter('generateAudio', i) as boolean;
				}
				const urlsRaw = (this.getNodeParameter('imageUrls', i) as string).trim();
				if (urlsRaw) {
					body.image_urls = urlsRaw.split(',').map((u) => u.trim()).filter(Boolean);
				}
				const reqKey = (this.getNodeParameter('requestKey', i) as string).trim();
				if (reqKey) body.requestKey = reqKey;
				const endpoint = operation === 'generateVideo' ? '/v1/videos/generations' : '/v1/images/generations';
				data = (await this.helpers.httpRequestWithAuthentication.call(this, 'apiCanvasApi', {
					method: 'POST',
					url: `${baseUrl}${endpoint}`,
					body,
					json: true,
				})) as IDataObject;
			} else if (operation === 'generateAudio') {
				const audioMode = this.getNodeParameter('audioMode', i) as string;
				const prompt = this.getNodeParameter('prompt', i) as string;
				const body: IDataObject = {
					modelId: this.getNodeParameter('modelId', i) as string,
					audioMode,
					make_instrumental: this.getNodeParameter('makeInstrumental', i) as boolean,
				};
				if (audioMode === 'inspiration') body.gpt_description_prompt = prompt;
				else body.prompt = prompt;
				const reqKey = (this.getNodeParameter('requestKey', i) as string).trim();
				if (reqKey) body.requestKey = reqKey;
				data = (await this.helpers.httpRequestWithAuthentication.call(this, 'apiCanvasApi', {
					method: 'POST',
					url: `${baseUrl}/v1/audio/generations`,
					body,
					json: true,
				})) as IDataObject;
			} else if (operation === 'getTask') {
				const taskId = this.getNodeParameter('taskId', i) as string;
				const task = (await this.helpers.httpRequestWithAuthentication.call(this, 'apiCanvasApi', {
					method: 'GET',
					url: `${baseUrl}/v1/tasks/${encodeURIComponent(taskId)}`,
					json: true,
				})) as IDataObject;
				const outputs = Array.isArray(task.outputs) ? (task.outputs as IDataObject[]) : [];
				const downloads: IDataObject[] = [];
				if (task.status === 'completed') {
					for (const out of outputs) {
						if (!out.assetId) continue;
						const dl = (await this.helpers.httpRequestWithAuthentication.call(this, 'apiCanvasApi', {
							method: 'POST',
							url: `${baseUrl}/v1/assets/${encodeURIComponent(String(out.assetId))}/download`,
							body: {},
							json: true,
						})) as IDataObject;
						downloads.push({ assetId: out.assetId, kind: out.kind, url: dl.url });
					}
				}
				data = { ...task, downloads };
			}

			results.push({ json: data, pairedItem: { item: i } });
		}

		return [results];
	}
}
