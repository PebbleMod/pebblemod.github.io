import React from 'react';
import {shallow} from 'enzyme';
import LazyTab from '../../../src/components/gui/lazy-tab';

describe('LazyTab', () => {
    test('loads its component when mounted', async () => {
        const LoadedTab = () => React.createElement('div');
        const load = jest.fn(() => Promise.resolve({default: LoadedTab}));
        const wrapper = shallow(
            <LazyTab
                componentProps={{value: 'test'}}
                load={load}
            />
        );

        expect(wrapper.find('[role="status"]')).toHaveLength(1);
        await Promise.resolve();
        wrapper.update();

        expect(load).toHaveBeenCalled();
        expect(wrapper.find(LoadedTab).prop('value')).toBe('test');
    });
});
