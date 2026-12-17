use axum::{Json, Router, http::StatusCode, routing::post};
use serde::{Deserialize, Serialize};
use std::net::SocketAddr;
use tower_http::services::{ServeDir, ServeFile};

const GOOGLE_SCRIPT_URL: &str = "https://script.google.com/macros/s/AKfycbzh1LBvmhgz2BMPcb1gSiDm_h2xS42_n_CIugLHaQtBkFOKYPkdl-j14kZD6jhzv2Olwg/exec";

#[derive(Deserialize, Serialize)]
struct RegisterPayload {
    name: String,
    age: serde_json::Value,
    city: String,
    education: String,
    number: String,
}

#[derive(Serialize)]
struct ApiResponse {
    success: bool,
    message: String,
}

async fn register_handler(Json(payload): Json<RegisterPayload>) -> (StatusCode, Json<ApiResponse>) {
    let client = reqwest::Client::new();
    let json_body = match serde_json::to_string(&payload) {
        Ok(b) => b,
        Err(_) => {
            return (
                StatusCode::BAD_REQUEST,
                Json(ApiResponse {
                    success: false,
                    message: "Invalid registration payload".to_string(),
                }),
            );
        }
    };

    match client
        .post(GOOGLE_SCRIPT_URL)
        .header("Content-Type", "text/plain")
        .body(json_body)
        .send()
        .await
    {
        Ok(resp) if resp.status().is_success() => (
            StatusCode::OK,
            Json(ApiResponse {
                success: true,
                message: "Registration successful".to_string(),
            }),
        ),
        Ok(resp) => (
            StatusCode::BAD_GATEWAY,
            Json(ApiResponse {
                success: false,
                message: format!("Upstream error: {}", resp.status()),
            }),
        ),
        Err(err) => (
            StatusCode::BAD_GATEWAY,
            Json(ApiResponse {
                success: false,
                message: format!("Failed to reach registration service: {}", err),
            }),
        ),
    }
}

#[tokio::main]
async fn main() {
    let static_service = ServeDir::new("static")
        .append_index_html_on_directories(true)
        .not_found_service(ServeFile::new("static/index.html"));

    let app = Router::new()
        .route("/api/register", post(register_handler))
        .fallback_service(static_service);

    let addr = SocketAddr::from(([0, 0, 0, 0], 8061));
    println!("Rising Mothers server listening on http://{}", addr);

    let listener = tokio::net::TcpListener::bind(addr)
        .await
        .expect("Failed to bind to port 8061");

    axum::serve(listener, app)
        .await
        .expect("Server error");
}
