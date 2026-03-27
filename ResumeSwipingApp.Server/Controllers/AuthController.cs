using Google.Apis.Auth;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace ResumeSwipingApp.Server.Controllers;

/// <summary>
/// Request body for Google sign-in.
/// The client sends the Google ID token obtained from Google OAuth.
/// </summary>
public class GoogleSignInDto
{
    public string IdToken { get; set; } = string.Empty;
}

/// <summary>
/// Authentication endpoints for cookie-based auth.
/// Route prefix: /api/auth
/// The [controller] token in the route is replaced by the controller class name without "Controller" suffix, so "AuthController" becomes "auth".
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class AuthController(IConfiguration configuration) : ControllerBase
{
    // Google client ID from configuration used to validate token audience.
    private readonly string _googleClientId = configuration["GoogleAuth:ClientId"]
        ?? throw new InvalidOperationException("GoogleAuth:ClientId is not configured.");

    /// <summary>
    /// Signs in a user using a Google ID token.
    /// Validate incoming ID token and expected audience (this app's Google client ID).
    /// Ensure required claims exist and email is verified.
    /// Create ClaimsPrincipal.
    /// Call HttpContext.SignInAsync(...) to issue the auth cookie (Set-Cookie response header).
    /// </summary>
    [HttpPost("google-sign-in")]
    [AllowAnonymous]
    public async Task<IActionResult> GoogleSignIn([FromBody] GoogleSignInDto? dto)
    {
        if (dto is null || string.IsNullOrWhiteSpace(dto.IdToken))
            return BadRequest(new { error = "IdToken is required" });

        try
        {
            var payload = await GoogleJsonWebSignature.ValidateAsync(
                dto.IdToken,
                new GoogleJsonWebSignature.ValidationSettings
                {
                    Audience = [_googleClientId]
                }); // Verify the token and get the payload (claims) if valid. Throws exception if invalid.

            if (payload is null || string.IsNullOrWhiteSpace(payload.Subject))
                return BadRequest(new { error = "Invalid Google token" });

            if (payload.EmailVerified != true || string.IsNullOrWhiteSpace(payload.Email))
                return BadRequest(new { error = "Google email is not verified" });

            // Build application identity claims from Google payload.
            var claims = new List<Claim>
            {
                new(ClaimTypes.NameIdentifier, payload.Subject),
                new(ClaimTypes.Email, payload.Email),
                new(ClaimTypes.Name, payload.Name ?? payload.Email)
            }; // Saving the Google sub in the NameIdentifier claim allows us to identify the user.

            var identity = new ClaimsIdentity(claims, CookieAuthenticationDefaults.AuthenticationScheme);
            var principal = new ClaimsPrincipal(identity);
            // When the client of this user makes future API calls, the browser will automatically include the auth cookie,
            // and the server will validate it and populate User.Claims with these claims for authorization and user info access.

            // Issues auth cookie according to AddCookie options configured in Program.cs.
            await HttpContext.SignInAsync(
                CookieAuthenticationDefaults.AuthenticationScheme,
                principal,
                new AuthenticationProperties
                {
                    IsPersistent = true,
                    AllowRefresh = true
                });

            return Ok(new
            {
                Name = payload.Name ?? string.Empty,
                Email = payload.Email ?? string.Empty
            });
        }
        catch
        {
            // Token validation failure (malformed, invalid signature, wrong audience, expired, etc.).
            return BadRequest(new { error = "Invalid Google token" });
        }
    }

    /// <summary>
    /// Signs out the current authenticated user.
    /// Requires authenticated user.
    /// SignOutAsync clears/invalidate auth cookie (Set-Cookie with expired value).
    /// [Authorize] makes this only accessible to users with valid auth cookie; otherwise returns 401 Unauthorized.
    /// </summary>
    [HttpPost("sign-out")]
    [Authorize]
    public async Task<IActionResult> SignOutCurrentUser()
    {
        await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
        return Ok();
    }

    /// <summary>
    /// Returns the current authenticated user's basic profile from claims.
    /// Used by client to check login state.
    /// This shows how to access the claims we set from the Google token after validating the cookie on incoming requests.
    /// [Authorize] makes this only accessible to users with valid auth cookie; otherwise returns 401 Unauthorized.
    /// </summary>
    [HttpGet("me")]
    [Authorize]
    public IActionResult Me()
    {
        return Ok(new
        {
            Name = User.FindFirst(ClaimTypes.Name)?.Value ?? string.Empty,
            Email = User.FindFirst(ClaimTypes.Email)?.Value ?? string.Empty
        });
    }
}