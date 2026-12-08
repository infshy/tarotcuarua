package vn.turtletarot.shop.upload;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/** Cho trình duyệt xem ảnh đã tải lên tại /api/images/tên-file. */
@Configuration
public class UploadWebConfig implements WebMvcConfigurer {

    private final Path directory;

    public UploadWebConfig(@Value("${shop.upload-dir}") String directory) throws IOException {
        this.directory = Path.of(directory).toAbsolutePath().normalize();
        // Thư mục phải có sẵn thì đường dẫn mới được hiểu là thư mục
        Files.createDirectories(this.directory);
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/api/images/**").addResourceLocations(directory.toUri().toString());
    }
}
