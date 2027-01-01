import React from 'react';
import {FormattedMessage} from 'react-intl';

class LazyTab extends React.Component {
    constructor (props) {
        super(props);
        this.state = {
            Component: null,
            error: null
        };
    }

    componentDidMount () {
        this.mounted = true;
        this.props.load().then(module => {
            if (this.mounted) {
                this.setState({Component: module.default});
            }
        }, error => {
            if (this.mounted) {
                this.setState({error});
            }
        });
    }

    componentWillUnmount () {
        this.mounted = false;
    }

    render () {
        const {Component, error} = this.state;
        if (error) throw error;
        if (!Component) {
            return (
                <div role="status">
                    <FormattedMessage
                        defaultMessage="Loading editor tab…"
                        description="Shown while the sound or costume editor tab loads"
                        id="pm.gui.loadingEditorTab"
                    />
                </div>
            );
        }
        return <Component {...this.props.componentProps} />;
    }
}

export default LazyTab;
