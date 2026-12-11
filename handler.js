import { SES } from "@aws-sdk/client-ses";

const ses = new SES();

function sendEmail(formData) {
    const emailParams = {
        Source: 'ferrinkatz@ferrinkatz.com', // SES SENDING EMAIL
        ReplyToAddresses: [formData.reply_to],
        Destination: {
            ToAddresses: ['ferrinkatz@ferrinkatz.com'], // SES RECEIVING EMAIL
        },
        Message: {
            Body: {
                Text: {
                    Charset: 'UTF-8',
                    Data: `${formData.message}\n\nName: ${formData.name}\nEmail: ${formData.reply_to}\n\n\nSource: ${formData.source}`,
                },
            },
            Subject: {
                Charset: 'UTF-8',
                Data: 'New message from ferrinkatz.com',
            },
        },
    };

    return ses.sendEmail(emailParams);
}

// Node.js 24+ Lambda runtimes only support async (promise-based) handlers.
async function staticSiteMailer(event) {
    let formData = JSON.parse(event.body);
    formData.source = event.requestContext.path;
    console.log(event)

    let statusCode = 200;
    let message;
    try {
        message = await sendEmail(formData);
    } catch (err) {
        statusCode = 500;
        message = err.message;
    }

    return {
        statusCode,
        headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': process.env.URL,
        },
        body: JSON.stringify({ message }),
    };
}

export { staticSiteMailer }
