A route is written as the source, `-`, then the destination, like `Pune - Mumbai`. Show each
`route` that has bookings and its `revenue` (the sum of `seats * fare`). Highest revenue first,
ties in alphabetical order of route.

## Tables

```sql
CREATE TABLE trains (id INTEGER PRIMARY KEY, name TEXT, source TEXT, destination TEXT);
CREATE TABLE bookings (id INTEGER PRIMARY KEY, train_id INTEGER, passenger TEXT, travel_date TEXT, seats INTEGER, fare INTEGER);
```

`bookings.train_id` is a `trains.id`. One booking can be for several `seats`, each costing `fare`.
