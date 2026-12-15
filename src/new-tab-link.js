import React, { Component } from 'react';
import Link from '@mui/material/Link';

class NewTabLink extends Component {
    render() {
        return (
            <Link href={this.props.href} target='_blank' rel='noopener noreferrer'>{this.props.title}</Link>
        );
    }
}

export default NewTabLink;
