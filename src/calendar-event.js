import React, { Component } from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import { red, grey, green } from '@mui/material/colors';
import NewTabLink from './new-tab-link';
import Utils from './utils';

class CalendarEvent extends Component {
    constructor(props) {
        super(props);

        this.rootRef = React.createRef();
    }

    render() {
        const { event } = this.props;

        let backgroundColor;
        if (event.cancelled) {
            backgroundColor = red[100];
        } else if (event.current) {
            backgroundColor = green[100];
        } else if (event.started) {
            backgroundColor = grey[100];
        }

        let startDate = event.start.format('LL');
        if (!event.started) {
            startDate = `${startDate} (${event.start.fromNow()})`
        }

        const summary = event.forumLink
            ? <NewTabLink href={event.forumLink} title={event.summary} />
            : event.summary;

        const locationUrl = Utils.getMapLink(event.location);
        const location = locationUrl ? <NewTabLink href={locationUrl} title={event.location} /> : '';

        return (
            <TableRow ref={this.rootRef} sx={{ backgroundColor }}>
                <TableCell>{startDate}</TableCell>
                <TableCell>{summary}</TableCell>
                <TableCell>{location}</TableCell>
                <TableCell><NewTabLink href={event.calendarLink} title='Открыть' /></TableCell>
            </TableRow>
        );
    }

    scrollTo() {
        window.scrollTo(0, this.rootRef.current.offsetTop);
    }
}

export default CalendarEvent;
