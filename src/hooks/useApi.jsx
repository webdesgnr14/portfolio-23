import * as React from 'react';

function getPreloaded(api_url) {
	const cache = window.__PRELOADED_API__;
	if (!cache) return undefined;

	if (Object.prototype.hasOwnProperty.call(cache, api_url)) {
		return cache[api_url];
	}

	if (!import.meta.env.PROD) {
		console.warn(
			'[useApi] __PRELOADED_API__ is present but has no entry for "' +
				api_url +
				'" - falling back to a live fetch. If this page is supposed to be preloaded, check that the PHP-side cache key matches this string exactly.'
		);
	}

	return undefined;
}

export default function useAPI(api_url, type = 'wp') {
	const [data, setData] = React.useState(() => getPreloaded(api_url));
	const [apiLoading, setApiLoading] = React.useState(false);
	const [apiError, setApiError] = React.useState(null);

	React.useEffect(() => {
		if (!api_url) return;
		if (getPreloaded(api_url) !== undefined) return;

		const origin = window.location.origin;
		const targetUrl = api_url.startsWith('http')
			? api_url
			: origin + '/wp-json/' + type + '/v2/' + api_url;

		async function loadData() {
			setApiLoading(true);
			setApiError(null);
			try {
				const res = await fetch(targetUrl, { method: 'GET' });
				if (!res.ok) {
					setApiError(new Error('Request failed: ' + res.status));
					setApiLoading(false);
					return;
				}
				const result = await res.json();
				setData(result);
			} catch (err) {
				setApiError(err);
			} finally {
				setApiLoading(false);
			}
		}

		loadData();
	}, [api_url, type]);

	return { data, apiLoading, apiError };
}
