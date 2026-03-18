package com.ssafy.ipo.common.infrastructure;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.servers.Server;
import java.util.List;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SwaggerConfig {

    @Bean
    public OpenAPI openAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("IPO API")
                        .version("v1")
                        .description("IPO 서비스 API 명세"))
                .servers(List.of(
                        new Server().url("https://api.redblackblossom.site").description("Production"),
                        new Server().url("http://localhost:8080").description("Local")
                ));
    }
}