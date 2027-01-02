const runAddons = () => {
    const loadAddons = () => import(/* webpackChunkName: "addons" */ './api');
    if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(loadAddons, {timeout: 2000});
    } else {
        window.setTimeout(loadAddons, 0);
    }
};

export default runAddons;
