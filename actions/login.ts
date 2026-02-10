"use server";

import * as z from "zod";
import { signIn } from "@/auth";
import { AuthError } from "next-auth";

const LoginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1, "Password is required"),
})

export const login = async (values: z.infer<typeof LoginSchema>) => {
    const validatedFields = LoginSchema.safeParse(values);

    if (!validatedFields.success) {
        return { error: "Invalid fields!" };
    }

    const { email, password } = validatedFields.data;

    try {
        await signIn("credentials", {
            email,
            password,
            redirect: false,
        });

        // Determine Splash Text Logic
        let splashText = "Kings Builders";
        if (email.toLowerCase().includes("admin@scitforte.com") || email.toLowerCase().includes("super")) {
            splashText = "Scit Forte";
        } else if (email.toLowerCase().includes("urban")) {
            splashText = "Urban Developers";
        }

        return { success: true, splashText };

    } catch (error) {
        if (error instanceof AuthError) {
            console.log("AuthError caught:", error.type);
            console.log("AuthError cause:", error.cause);
            if (error.cause && typeof error.cause === 'object' && 'err' in error.cause) {
                console.log("Nested Error:", (error.cause as any).err);
            }
            switch (error.type) {
                case "CredentialsSignin":
                    return { error: "Invalid credentials!" };
                default:
                    return { error: "Something went wrong! Error: " + error.type };
            }
        }

        console.log("Unknown error in login action:", error);
        throw error;
    }
};
