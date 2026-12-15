import React, { Component } from 'react';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableBody from '@mui/material/TableBody';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import CalendarEvent from './calendar-event'

class Calendar extends Component {
    constructor(props) {
        super(props);

        this.eventRefs = {};
        this.nextEvent = null;
    }

    render() {
        const year = this.props.year;
        const selectedYear = year === '' ? null : Number(year);
        const filter = this.props.filter.trim().toLowerCase();
        const events = this.props.events.filter((event) => {
            const matchesYear = selectedYear === null || event.start.year() === selectedYear;
            const matchesSearch = !filter || (event.summary || '').toLowerCase().includes(filter);

            return matchesYear && matchesSearch;
        });

        const nextEvents = events.filter(event => !event.started || event.current);
        this.nextEvent = nextEvents.length > 0 ? nextEvents[0] : null;

        const calendarEvents = events.map((event) => <CalendarEvent key={event.id} event={event} ref={this.eventRefs[event.id] = React.createRef()} />);

        return (
            <Paper sx={{ width: '100%', overflowX: 'auto' }}>
                <Table sx={{ minWidth: 700 }}>
                    <TableHead>
                        <TableRow>
                            <TableCell>Дата проведения</TableCell>
                            <TableCell>Мероприятие</TableCell>
                            <TableCell>Место проведения</TableCell>
                            <TableCell>Календарь</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {calendarEvents}
                    </TableBody>
                </Table>
            </Paper>
        );
    }

    componentDidMount() {
        this.scrollToNextEvent();
    }

    componentDidUpdate() {
        this.scrollToNextEvent();
    }

    scrollToNextEvent() {
        if (this.nextEvent) {
            this.eventRefs[this.nextEvent.id].current.scrollTo();
        }
    }
}

export default Calendar;
