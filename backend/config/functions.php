<?php

function generateToken($length = 32)
{
    return bin2hex(random_bytes($length));
}

function createMailer($to)
{
    $mail = new PHPMailer\PHPMailer\PHPMailer();
    $mail->isSMTP();
    $mail->Host = $_ENV['MAIL_HOST'];
    $mail->SMTPAuth = true;
    $mail->Username = $_ENV['MAIL_USERNAME'];
    $mail->Password = $_ENV['MAIL_PASSWORD'];
    $mail->SMTPSecure = 'tls';
    $mail->Port = $_ENV['MAIL_PORT'];

    $mail->setFrom($_ENV['MAIL_FROM'], $_ENV['MAIL_FROM_NAME']);
    $mail->addAddress($to);

    return $mail;
}

function sendResetEmail($email, $username, $token)
{
    $resetLink = $_ENV['APP_URL'] . '/reset-password/' . $token;

    $mail = createMailer($email);
    $mail->isHTML(true);
    $mail->Subject = 'Password Reset Request for We the Poll';
    $mail->Body = "Hello <b>$username</b>,<br>
    Your We the Poll password can be reset by clicking the link below. If you did not request a new password, please ignore this email.<br>
    <a href='$resetLink'>Reset Password</a>";

    return $mail->send();
}

function sendCodeEmail($email, $code)
{
    $mail = createMailer($email);
    $mail->isHTML(false);
    $mail->Subject = "Change Email Request";
    $mail->Body    = "Your verification code to change your email is: $code";

    return $mail->send();
}

function sendVerificationEmail($email, $username, $token)
{
    $verificationUrl = $_ENV['APP_URL'] . "/verify/" . $token;

    $mail = createMailer($email);
    $mail->isHTML(true);
    $mail->Subject = 'Verify your account for We the Poll';
    $mail->Body = "Hello <b>$username</b>,<br>
    <a href='$verificationUrl'>Click here to verify your account</a>";

    return $mail->send();
}

function sendVerificationEmail2($email, $username, $token)
{
    $verificationUrl = $_ENV['APP_URL'] . "/verify-email/$token?email=" . urlencode($email);

    $mail = createMailer($email);
    $mail->isHTML(true);
    $mail->Subject = 'Verify your email for We the Poll';
    $mail->Body = "Hello <b>$username</b>,<br>
    <a href='$verificationUrl'>Click here to verify your new email</a>";

    return $mail->send();
}

function sendConfirmationEmail($email, $username)
{
    $mail = createMailer($email);
    $mail->isHTML(true);
    $mail->Subject = 'Password changed!';
    $mail->Body = "Hello <b>$username</b>,<br>
    <a>Your password has been changed.</a>";

    return $mail->send();
}
