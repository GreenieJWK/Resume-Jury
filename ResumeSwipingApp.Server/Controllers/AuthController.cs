using Google.Apis.Auth;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ResumeSwipingApp.Server.Models;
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

            var guestId = "";
            // keep Id of any guest that was created before logging in
            if(User.FindFirst(ClaimTypes.Role)?.Value == "Guest")
            {
                guestId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if(guestId == null)
                {
                    guestId = "";
                }
            }

            // Build application identity claims from Google payload.
            var claims = new List<Claim>
            {
                new(ClaimTypes.NameIdentifier, payload.Subject),
                new(ClaimTypes.Email, payload.Email),
                new(ClaimTypes.Name, payload.Name ?? payload.Email),
                new(ClaimTypes.Role, "User"),
                new(ClaimTypes.UserData, guestId) // keeping the Id of any Guest that was created before logging in, so it's data can be transferred to the User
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
    [Authorize(Roles ="User")]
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
    [Authorize(Roles ="User")]
    public IActionResult Me()
    {
        return Ok(new
        {
            Name = User.FindFirst(ClaimTypes.Name)?.Value ?? string.Empty,
            Email = User.FindFirst(ClaimTypes.Email)?.Value ?? string.Empty
        });
    }

    [HttpPost("guest-sign-in")]
    [AllowAnonymous]
    public async Task<IActionResult> GuestSignIn()
    {
        // first check if a Guest is already in use
        if (User.FindFirst(ClaimTypes.Role)?.Value == "Guest")
        {
            // if so, don't need to set up another
            return Ok("already logged in as a Guest");
        }


        // Build application identity claims without any google payload information
        var guestId = Guid.NewGuid();
        //var guestId = Guid.Parse("3761dd8d-702b-459f-9397-5329cb8cb8bc");
        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, guestId.ToString()),
            new(ClaimTypes.Email, "Guest Account"),
            new(ClaimTypes.Name, ""),
            new(ClaimTypes.Role, "Guest")
        }; // Saving a Guid in the NameIdentifier claim allows us to keep track of this Guest
        Console.WriteLine("new Guest Id = " + guestId);
        // no authentication scheme for identity so the Guest's IsAuthenticated == false
        var identity = new ClaimsIdentity(claims, CookieAuthenticationDefaults.AuthenticationScheme);
        var principal = new ClaimsPrincipal(identity);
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
            Id = guestId
        });
    }
}