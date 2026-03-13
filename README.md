

## For local dev

### Frontend server
To start the frontend, create client/**.env** file
```yaml
VITE_GOOGLE_CLIENT_ID={YOUR_GOOGLE_CLIENT_ID}
VITE_API_URL=http://localhost:8080/api
```

### Backend server
create a server/src/main/resources/**application-local.yml** file
```yaml
spring:
  datasource:
    url: jdbc:h2:mem:authdb
    driver-class-name: org.h2.Driver
    username: sa
    password: password
  h2:
    console:
      enabled: true

jwt:
  secret: {YOUR_JWT_SECRET}

google:
  client-id: {YOUR_GOOGLE_CLIENT_ID}
```

Run shall command at server/
```shell
gradle bootRun --args='--spring.profiles.active=local'
```