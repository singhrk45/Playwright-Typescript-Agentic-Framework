import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { ZodSchema } from 'zod';
import { FrameworkLogger } from '@utils/logger';
import * as allure from 'allure-js-commons';

export interface RequestOptions {
  headers?: Record<string, string>;
  params?: Record<string, string | number>;
  data?: unknown;
}

/**
 * Base API client for all API services.
 */
export class BaseApiClient {
  constructor(protected readonly request: APIRequestContext) {}

  protected async get<T>(url: string,schema: ZodSchema<T>,options?: RequestOptions): Promise<T> {
    const startTime = Date.now();
    FrameworkLogger.apiRequest('GET',url,undefined,options?.params,options?.headers);
    await allure.attachment(`GET ${url} - Request`,JSON.stringify({method:'GET',url,headers:options?.headers??{},queryParams:options?.params??{}},null,2),'application/json');
    const response = await this.request.get(url,{headers:options?.headers,params:options?.params});
    return this.parse(response,schema,'GET',url,startTime);
  }

  protected async post<T>(url:string,body:unknown,schema:ZodSchema<T>,options?:RequestOptions):Promise<T>{
    const startTime=Date.now();
    FrameworkLogger.apiRequest('POST',url,body,options?.params,options?.headers);
    await allure.attachment(`POST ${url} - Request`,JSON.stringify({method:'POST',url,headers:options?.headers??{},body},null,2),'application/json');
    const response=await this.request.post(url,{data:body,headers:options?.headers});
    return this.parse(response,schema,'POST',url,startTime);
  }

  protected async patch<T>(url:string,body:unknown,schema:ZodSchema<T>,options?:RequestOptions):Promise<T>{
    const startTime=Date.now();
    FrameworkLogger.apiRequest('PATCH',url,body,options?.params,options?.headers);
    await allure.attachment(`PATCH ${url} - Request`,JSON.stringify({method:'PATCH',url,headers:options?.headers??{},body},null,2),'application/json');
    const response=await this.request.patch(url,{data:body,headers:options?.headers});
    return this.parse(response,schema,'PATCH',url,startTime);
  }

  protected async delete(url:string,options?:RequestOptions):Promise<APIResponse>{
    FrameworkLogger.apiRequest('DELETE',url,undefined,options?.params,options?.headers);
    await allure.attachment(`DELETE ${url} - Request`,JSON.stringify({method:'DELETE',url,headers:options?.headers??{},queryParams:options?.params??{}},null,2),'application/json');
    return this.request.delete(url,{headers:options?.headers});
  }

  protected validateBusinessCode(body:{metadata?:{code?:string;message?:string;}},expectedCode:string):void{
    const actualCode=body.metadata?.code;
    if(actualCode!==expectedCode){
      throw new Error(['Business validation failed.',`Expected Business Code : ${expectedCode}`,`Actual Business Code   : ${actualCode ?? 'undefined'}`,`Message                : ${body.metadata?.message ?? 'N/A'}`].join('\n'));
    }
  }

  private async parse<T>(response:APIResponse,schema:ZodSchema<T>,method:string,url:string,startTime:number):Promise<T>{
    const duration=Date.now()-startTime;
    let body:unknown;
    try{body=await response.json();}catch{body=await response.text();}
    FrameworkLogger.apiResponse(response.status(),duration,body);
    await allure.attachment(`${method} ${url} - Response`,JSON.stringify({status:response.status(),ok:response.ok(),duration:`${duration} ms`,body},null,2),'application/json');
    if(!response.ok()){
      await allure.attachment(`${method} ${url} - HTTP Error`,JSON.stringify(body,null,2),'application/json');
      throw new Error(['HTTP request failed.',`Method      : ${method}`,`URL         : ${url}`,`Status Code : ${response.status()}`,`Duration    : ${duration} ms`,'','Response:',JSON.stringify(body,null,2)].join('\n'));
    }
    const parsed=schema.safeParse(body);
    if(!parsed.success){
      await allure.attachment(`${method} ${url} - Schema Validation Error`,JSON.stringify(parsed.error.format(),null,2),'application/json');
      throw new Error(['Response schema validation failed.',`Method : ${method}`,`URL    : ${url}`,'',parsed.error.message].join('\n'));
    }
    return parsed.data;
  }
}

