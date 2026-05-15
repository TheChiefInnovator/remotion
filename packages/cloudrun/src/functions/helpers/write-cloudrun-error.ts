import fs from 'node:fs';
import {Storage} from '@google-cloud/storage';

export type CloudrunErrorInfo = {
	type: 'renderer' | 'browser' | 'stitcher' | 'webhook';
	message: string;
	name: string;
	stack: string;
};

export const writeCloudrunError = async ({
	bucketName,
	renderId,
	errorInfo,
	publicUpload,
	noAclUpload,
}: {
	bucketName: string;
	renderId: string;
	errorInfo: CloudrunErrorInfo;
	publicUpload: boolean;
	noAclUpload: boolean;
}) => {
	const storage = new Storage();

	const tempFilePath = '/tmp/errorInfo.txt';

	fs.writeFileSync(tempFilePath, JSON.stringify(errorInfo));

	await storage.bucket(bucketName).upload(tempFilePath, {
		destination: `renders/${renderId}/error.txt`,
		predefinedAcl: noAclUpload
			? undefined
			: publicUpload
				? 'publicRead'
				: 'projectPrivate',
	});
};
