# GeoAssist product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- Clients manage sites, report breakdowns, and assign technicians to missions.
- Technicians share their location and availability, then accept and progress assigned missions.

## Product Purpose

GeoAssist connects reported site issues with nearby available technicians and tracks each intervention through resolution.

## Operating Context

The React frontend communicates with the Express API. Authenticated users have client or technician roles. Sites have geographic locations; breakdowns belong to sites; missions connect breakdowns and technicians.

## Capabilities and Constraints

- The frontend uses React and Vite; the backend uses Express, Mongoose, and MongoDB.
- Authentication uses `POST /api/auth/login` and returns a JWT and user record.
- Nearby technician lookup is limited to 5 km and returns up to five technicians.
- Login persists a verified session in localStorage, and protected URL routes limit access by role.

## Brand Commitments

- Keep the product name GeoAssist.
- The user selected a light map-centered Pinterest dashboard as the visual reference and a soft green task dashboard as a palette reference. The corresponding durable visual rules live in DESIGN.md.

## Evidence on Hand

- The source of truth for implemented endpoints and roles is `../backend/src`.
- Pinterest references: [map and detail dashboard](https://www.pinterest.com/pin/630644754105799298/) and [green task dashboard](https://www.pinterest.com/pin/645492559129937278/).
