type OtpData = {
    otp: string;
    expiry: number;
}

const otpStore = new Map<string, OtpData>();

export const setOtp = (email: string, otp: string)=>{
    otpStore.set(email, {
        otp,
        expiry: Date.now() + 2*60*1000
    })
}

export const getOtp = (email: string)=>{
    otpStore.get(email);
}

export const deleteOtp = (email: string) => {
    otpStore.delete(email);
}

export const sendOtp = (email: string) => {
    const otp = Math.floor(100000 + Math.random()*900000).toString();

    setOtp(email, otp);

    return otp;
}

export const verifyOtpUtil = (email: string, otp: string)=>{
    const storedData = otpStore.get(email);

    if(storedData && storedData.otp === otp && Date.now() < storedData.expiry){
        return {valid: "correct"};
    }

    else if(!storedData){
        return {valid: "notExist"}
    }

    else if(storedData && storedData.otp !== otp){
        return {valid: "incorrect"}
    }

    else if(Date.now() >= storedData.expiry){
        return {valid: "expired"}
    }
    
    else{
        return {valid: "else"};
    }
}
