Show the `name` and `destination` of every train that starts from `Delhi`, in alphabetical order of
name.

## Tables

```sql
CREATE TABLE trains (id INTEGER PRIMARY KEY, name TEXT, source TEXT, destination TEXT);
CREATE TABLE bookings (id INTEGER PRIMARY KEY, train_id INTEGER, passenger TEXT, travel_date TEXT, seats INTEGER, fare INTEGER);
```

`bookings.train_id` is a `trains.id`. One booking can be for several `seats`, each costing `fare`.
