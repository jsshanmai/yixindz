package com.xinzhongshi.config;

import com.xinzhongshi.dto.Result;
import com.xinzhongshi.utils.JwtUtil;
import com.alibaba.fastjson2.JSON;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

@Slf4j
@Component
public class JwtInterceptor implements HandlerInterceptor {
    
    @Autowired
    private JwtUtil jwtUtil;
    
    @Value("${jwt.header}")
    private String header;
    
    @Value("${jwt.prefix}")
    private String prefix;
    
    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        // 放行OPTIONS请求
        if ("OPTIONS".equals(request.getMethod())) {
            return true;
        }
        
        // 获取token
        String authHeader = request.getHeader(header);
        if (authHeader == null || !authHeader.startsWith(prefix + " ")) {
            writeErrorResponse(response, 401, "未提供有效的认证信息");
            return false;
        }
        
        String token = authHeader.substring(prefix.length() + 1);
        
        // 验证token
        if (!jwtUtil.validateToken(token)) {
            writeErrorResponse(response, 401, "Token无效或已过期");
            return false;
        }
        
        // 获取用户信息并设置到request属性中
        Long userId = jwtUtil.getUserIdFromToken(token);
        String username = jwtUtil.getUsernameFromToken(token);
        String role = jwtUtil.getRoleFromToken(token);
        
        request.setAttribute("userId", userId);
        request.setAttribute("username", username);
        request.setAttribute("role", role);
        
        return true;
    }
    
    private void writeErrorResponse(HttpServletResponse response, int code, String message) throws Exception {
        response.setContentType("application/json;charset=UTF-8");
        response.setStatus(code);
        response.getWriter().write(JSON.toJSONString(Result.error(code, message)));
    }
}
