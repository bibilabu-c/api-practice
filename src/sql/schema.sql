create table if not exists guest (
    id int GENERATED ALWAYS AS IDENTITY primary key,
    name varchar(255) not null,
    contact varchar(255) not null

);

create table if not exists room (
    room_number int primary key,
    room_type varchar(50) not null,
    price decimal(10, 2) not null,
    is_available boolean not null default true
);


create table if not exists reservation (
    id int GENERATED ALWAYS AS IDENTITY primary key,
    guest_id int not null references guest(id),
    room_number int not null references room(room_number),
    check_in_date date not null,
    check_out_date date not null,
    status varchar(20) not null default 'confirmed',
    constraint reservation_status_check check (status in ('confirmed', 'checked_in', 'checked_out', 'cancelled'))
);

alter table reservation
    add column if not exists status varchar(20) not null default 'confirmed';

alter table reservation
    drop constraint if exists reservation_status_check;

alter table reservation
    add constraint reservation_status_check
    check (status in ('confirmed', 'checked_in', 'checked_out', 'cancelled'));


