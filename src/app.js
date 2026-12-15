import React, { Component } from 'react';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import InputBase from '@mui/material/InputBase';
import SearchIcon from '@mui/icons-material/Search';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Box from '@mui/material/Box';
import moment from 'moment';
import Calendar from './calendar';
import Utils from './utils';

const CALENDAR_ID = 'dda9q2ui2pt8qerj9dk6t5npbo@group.calendar.google.com';
const API_KEY = 'AIzaSyBjEOL_oeuRA5x2RB52NjvtHoucvjOEa3g';

const styles = {
    appBar: {
        backgroundColor: '#cadceb',
        color: '#105289',
    },
    grow: {
        flexGrow: 1,
    },
    search: (theme) => ({
        position: 'relative',
        borderRadius: `${theme.shape.borderRadius}px`,
        backgroundColor: theme.palette.common.white,
        marginLeft: 0,
        width: '100%',
        [theme.breakpoints.up('sm')]: {
            marginLeft: theme.spacing(1),
            width: 'auto',
        },
    }),
    searchIcon: (theme) => ({
        width: theme.spacing(5),
        height: '100%',
        position: 'absolute',
        pointerEvents: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    }),
    input: (theme) => ({
        color: 'inherit',
        width: '100%',
        '& .MuiInputBase-input': {
            paddingTop: theme.spacing(1),
            paddingRight: theme.spacing(1),
            paddingBottom: theme.spacing(1),
            paddingLeft: theme.spacing(5),
            transition: theme.transitions.create('width'),
            width: '100%',
            [theme.breakpoints.up('sm')]: {
                width: 120,
                '&:focus': {
                    width: 200,
                },
            },
        },
    }),
    yearControl: (theme) => ({
        color: 'inherit',
        paddingLeft: theme.spacing(1),
        margin: theme.spacing(1),
        minWidth: 120,
        backgroundColor: theme.palette.common.white,
    }),
    container: (theme) => ({
        marginTop: '64px',
        padding: theme.spacing(1),
    }),
};

class App extends Component {
    constructor(props) {
        super(props);

        this.state = {
            events: [],
            years: [],
            year: '',
            filter: ''
        };
    }

    componentDidMount() {
        this.loadData();
    }

    render() {
        const { events, year, filter } = this.state;

        const content = events && events.length
            ? <Calendar events={events} year={year} filter={filter} />
            : <div>Нет данных</div>;

        const years = this.state.years.map((year) => <MenuItem value={year} key={year}>{year}</MenuItem>);

        return (
            <div>
                <AppBar position="fixed" sx={styles.appBar}>
                    <Toolbar>
                        <Typography variant="h6" color="inherit">Календарь</Typography>
                        <div>
                            <Select variant="standard" sx={styles.yearControl}
                                value={this.state.year}
                                onChange={this.handleYearChange}
                                name="year"
                                displayEmpty
                            >
                                <MenuItem value="">Весь</MenuItem>
                                {years}
                            </Select>
                        </div>
                        <Box sx={styles.grow} />
                        <Box sx={styles.search}>
                            <Box sx={styles.searchIcon}>
                                <SearchIcon />
                            </Box>
                            <InputBase
                                placeholder="Поиск..."
                                sx={styles.input}
                                onChange={this.handleSearchChange}
                            />
                        </Box>
                    </Toolbar>
                </AppBar>
                <Box sx={styles.container}>
                    {content}
                </Box>
            </div>
        );
    }

    handleYearChange = (event) => {
        this.setState({ year: event.target.value });
        window.scroll(0, 0);
    }

    handleSearchChange = (event) => {
        this.setState({ filter: event.target.value.trim() });
    }

    loadData(previous, pageToken) {
        if (!previous) {
            previous = [];
        }

        let url = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(CALENDAR_ID)}/events?key=${API_KEY}`;
        if (pageToken) {
            url = `${url}&pageToken=${encodeURIComponent(pageToken)}`
        }

        const http = new XMLHttpRequest();
        http.open('GET', url);
        http.addEventListener('load', () => {
            const response = JSON.parse(http.response);
            let result = [...previous]

            if (response.items) {
                const events = response.items
                    .filter(i => i.kind === 'calendar#event')
                    .map(this.mapCalendarEvent);

                result = [...result, ...events]
            }

            if (response.nextPageToken) {
                this.loadData(result, response.nextPageToken);
            } else {
                result.sort((a, b) => {
                    return a.start < b.start ? -1 : a.start > b.start ? 1 : 0;
                });

                const years = [];
                for (let i = 0; i < result.length; i++) {
                    const year = result[i].start.year();
                    if (years.indexOf(year) === -1) {
                        years.push(year);
                    }
                }
                years.sort((a, b) => b - a);

                let year = '';
                if (years.length > 0) {
                    const currentYear = moment().year();
                    year = years.indexOf(currentYear) === -1 ? years[0] : currentYear;
                }

                this.setState({ events: result, years: years, year: year });
            }
        });

        http.send();
    }

    mapCalendarEvent(event) {
        const now = moment();
        const cancelled = Utils.isCancelled(event);
        let forumLink = null;

        if (event.description) {
            const links = Utils.getLinks(event.description);
            const forumLinks = Utils.getForumLinks(event.description);
            forumLink = forumLinks ? forumLinks[0] : links ? links[0] : null
        }

        const start = moment(event.start.date || event.start.dateTime);
        const end = moment(event.end.date || event.end.dateTime);

        return {
            id: event.id,
            calendarLink: event.htmlLink,
            summary: event.summary,
            description: event.description,
            location: event.location,
            start: start,
            end: end,
            cancelled: cancelled,
            started: start < now,
            current: start < now && end > now,
            forumLink: forumLink
        }
    }
}

export default App;
